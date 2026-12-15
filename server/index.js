import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { getDb, hashPassword, verifyPassword } from './db.js';
import {
  requireAuth,
  createSession,
  deleteSession,
  setSessionCookie,
  clearSessionCookie,
  sanitizeUser,
  parseCookies,
  SESSION_COOKIE_NAME,
} from './middleware/auth.js';
import {
  PROVIDER_META,
  listRestaurants,
  getRestaurantWithMenu,
  discoverAffordableMeals,
  getAffordableCombos,
  placeOrder,
  syncDemoOrderStatuses,
  getMonthBoundariesISO,
} from './services/restaurantProvider.js';
import {
  generateAIMealRecommendations,
  generateWeeklyMealPlan,
} from './services/aiRecommendationEngine.js';

function getUserOrders(db, userId) {
  syncDemoOrderStatuses(userId);
  const rows = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC')
    .all(userId);
  return rows.map((row) => ({
    ...row,
    items: JSON.parse(row.items_json || '[]'),
  }));
}

function getUserExpenses(db, userId) {
  return db
    .prepare('SELECT * FROM expenses WHERE user_id = ? ORDER BY date DESC, created_at DESC')
    .all(userId);
}

export function createApp() {
  const db = getDb();
  const app = express();

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => {
    res.json({ ok: true, provider: PROVIDER_META });
  });

  // --- Authentication ---
  app.post('/api/auth/signup', (req, res) => {
    const { fullName, email, password, confirmPassword } = req.body || {};

    const cleanName = String(fullName || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const pwd = String(password || '');
    const confirmPwd = String(confirmPassword || '');

    if (cleanName.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (pwd.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }
    if (pwd !== confirmPwd) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existing) {
      return res
        .status(409)
        .json({ error: 'An account with this email already exists. Please log in instead.' });
    }

    const userId = `user-${crypto.randomUUID()}`;
    const passwordHash = hashPassword(pwd);
    const nowISO = new Date().toISOString();

    db.prepare(`
      INSERT INTO users (
        id, full_name, email, password_hash, pocket_money, monthly_budget,
        alerts_enabled, budget_configured, food_preference, favorite_cuisines, created_at
      ) VALUES (?, ?, ?, ?, 0, 0, 1, 0, 'All', '[]', ?)
    `).run(userId, cleanName, cleanEmail, passwordHash, nowISO);

    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    const { token, expiresAt } = createSession(userId);
    setSessionCookie(res, token, expiresAt);

    res.status(201).json({
      user: sanitizeUser(userRow),
      orders: [],
      expenses: [],
      provider: PROVIDER_META,
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    const pwd = String(password || '');

    if (!cleanEmail || !pwd) {
      return res.status(400).json({ error: 'Please enter both email and password.' });
    }

    const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail);
    if (!userRow || !verifyPassword(pwd, userRow.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const { token, expiresAt } = createSession(userRow.id);
    setSessionCookie(res, token, expiresAt);

    res.json({
      user: sanitizeUser(userRow),
      orders: getUserOrders(db, userRow.id),
      expenses: getUserExpenses(db, userRow.id),
      provider: PROVIDER_META,
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    const cookies = parseCookies(req.headers.cookie || '');
    const token = cookies[SESSION_COOKIE_NAME];
    if (token) {
      deleteSession(token);
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth, (req, res) => {
    res.json({
      user: req.user,
      orders: getUserOrders(db, req.user.id),
      expenses: getUserExpenses(db, req.user.id),
      provider: PROVIDER_META,
    });
  });

  // --- Wallet & Profile Settings ---
  app.patch('/api/wallet', requireAuth, (req, res) => {
    const {
      pocketMoney,
      monthlyBudget,
      alertsEnabled,
      fullName,
      foodPreference,
      favoriteCuisines,
    } = req.body || {};

    const nextPocket =
      pocketMoney !== undefined ? Math.round(Number(pocketMoney)) : req.user.pocketMoney;
    const nextBudget =
      monthlyBudget !== undefined ? Math.round(Number(monthlyBudget)) : req.user.monthlyBudget;

    if (pocketMoney !== undefined || monthlyBudget !== undefined) {
      if (Number.isNaN(nextPocket) || nextPocket <= 0) {
        return res.status(400).json({ error: 'Monthly pocket money must be greater than ₹0.' });
      }
      if (Number.isNaN(nextBudget) || nextBudget <= 0) {
        return res.status(400).json({ error: 'Monthly food budget must be greater than ₹0.' });
      }
      if (nextBudget > nextPocket) {
        return res
          .status(400)
          .json({ error: 'Monthly food budget cannot exceed your total monthly pocket money.' });
      }
    }

    const nextAlerts =
      alertsEnabled !== undefined ? (alertsEnabled ? 1 : 0) : req.userRow.alerts_enabled;
    const nextName =
      fullName !== undefined && String(fullName).trim().length >= 2
        ? String(fullName).trim()
        : req.userRow.full_name;
    const allowedPrefs = ['All', 'Veg', 'Non-Veg'];
    const nextPref = allowedPrefs.includes(foodPreference)
      ? foodPreference
      : req.userRow.food_preference;
    const nextCuisines = Array.isArray(favoriteCuisines)
      ? JSON.stringify(favoriteCuisines.slice(0, 8))
      : req.userRow.favorite_cuisines;

    const configured = nextPocket > 0 && nextBudget > 0 ? 1 : req.userRow.budget_configured;

    db.prepare(`
      UPDATE users
      SET full_name = ?,
          pocket_money = ?,
          monthly_budget = ?,
          alerts_enabled = ?,
          budget_configured = ?,
          food_preference = ?,
          favorite_cuisines = ?
      WHERE id = ?
    `).run(
      nextName,
      nextPocket,
      nextBudget,
      nextAlerts,
      configured,
      nextPref,
      nextCuisines,
      req.user.id
    );

    const updatedRow = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    res.json({ user: sanitizeUser(updatedRow) });
  });

  // --- Restaurants & Affordable Meals (Swiggy-Compatible Provider) ---
  app.get('/api/restaurants', requireAuth, (req, res) => {
    const { search, cuisine, maxPrice, vegOnly } = req.query;
    const restaurants = listRestaurants({
      search,
      cuisine,
      maxPrice: maxPrice ? Number(maxPrice) : null,
      vegOnly: vegOnly === 'true' || vegOnly === '1',
    });
    res.json({ restaurants, provider: PROVIDER_META });
  });

  app.get('/api/restaurants/:id', requireAuth, (req, res) => {
    const restaurant = getRestaurantWithMenu(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found.' });
    }
    res.json({ restaurant, provider: PROVIDER_META });
  });

  app.get('/api/meals/affordable', requireAuth, (req, res) => {
    const { maxPrice, cuisine, category, vegOnly, combosOnly, search } = req.query;
    const veg = vegOnly === 'true' || vegOnly === '1';
    const meals = discoverAffordableMeals({
      maxPrice: maxPrice ? Number(maxPrice) : 100,
      cuisine,
      category,
      vegOnly: veg,
      combosOnly: combosOnly === 'true' || combosOnly === '1',
      search,
    });
    const combos = getAffordableCombos(veg);
    res.json({ meals, combos, provider: PROVIDER_META });
  });

  // --- Orders (Automatic Wallet Deduction) ---
  app.get('/api/orders', requireAuth, (req, res) => {
    res.json({
      orders: getUserOrders(db, req.user.id),
      provider: PROVIDER_META,
    });
  });

  app.post('/api/orders', requireAuth, (req, res) => {
    try {
      const { restaurantId, items, mealCategory, deliveryNote, idempotencyKey } = req.body || {};
      const result = placeOrder({
        userId: req.user.id,
        restaurantId,
        items,
        mealCategory,
        deliveryNote,
        idempotencyKey,
      });

      const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
      res.status(result.duplicate ? 200 : 201).json({
        ...result,
        user: sanitizeUser(updatedUser),
        orders: getUserOrders(db, req.user.id),
        expenses: getUserExpenses(db, req.user.id),
        provider: PROVIDER_META,
      });
    } catch (err) {
      res.status(err.status || 500).json({
        error: err.message || 'Unable to place order.',
        code: err.code || 'ORDER_FAILED',
        details: err.details || null,
      });
    }
  });

  app.post('/api/orders/:id/advance-status', requireAuth, (req, res) => {
    const order = db
      .prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    const nextStatus =
      order.status === 'Confirmed'
        ? 'Preparing'
        : order.status === 'Preparing'
        ? 'Delivered'
        : 'Delivered';

    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(nextStatus, order.id);
    res.json({ orders: getUserOrders(db, req.user.id) });
  });

  // --- Expenses (Order-driven primary + optional secondary offline meal entry) ---
  app.get('/api/expenses', requireAuth, (req, res) => {
    res.json({ expenses: getUserExpenses(db, req.user.id) });
  });

  app.post('/api/expenses', requireAuth, (req, res) => {
    const { name, amount, category, date, notes } = req.body || {};
    const cleanName = String(name || '').trim();
    const numAmount = Math.round(Number(amount));
    const allowedCategories = ['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Other'];
    const cleanCategory = allowedCategories.includes(category) ? category : 'Other';
    const cleanDate = date || getMonthBoundariesISO().todayISO;

    if (!cleanName) {
      return res.status(400).json({ error: 'Please enter an expense description.' });
    }
    if (Number.isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than ₹0.' });
    }

    const id = `exp-${crypto.randomUUID()}`;
    const nowISO = new Date().toISOString();
    db.prepare(`
      INSERT INTO expenses (id, user_id, order_id, name, amount, category, date, notes, source, created_at)
      VALUES (?, ?, NULL, ?, ?, ?, ?, ?, 'manual', ?)
    `).run(
      id,
      req.user.id,
      cleanName,
      numAmount,
      cleanCategory,
      cleanDate,
      String(notes || '').trim(),
      nowISO
    );

    res.status(201).json({ expenses: getUserExpenses(db, req.user.id) });
  });

  app.patch('/api/expenses/:id', requireAuth, (req, res) => {
    const existing = db
      .prepare('SELECT * FROM expenses WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user.id);
    if (!existing) {
      return res.status(404).json({ error: 'Expense entry not found.' });
    }

    const { name, amount, category, date, notes } = req.body || {};
    const allowedCategories = ['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Other'];
    const nextCategory = allowedCategories.includes(category) ? category : existing.category;

    if (existing.source === 'order') {
      // Preserve order-backed amount & date integrity; allow updating category or notes
      db.prepare('UPDATE expenses SET category = ?, notes = ? WHERE id = ?').run(
        nextCategory,
        notes !== undefined ? String(notes).trim() : existing.notes,
        existing.id
      );
    } else {
      const nextName = name !== undefined ? String(name).trim() || existing.name : existing.name;
      const nextAmount =
        amount !== undefined && Number(amount) > 0 ? Math.round(Number(amount)) : existing.amount;
      const nextDate = date || existing.date;
      db.prepare(
        'UPDATE expenses SET name = ?, amount = ?, category = ?, date = ?, notes = ? WHERE id = ?'
      ).run(
        nextName,
        nextAmount,
        nextCategory,
        nextDate,
        notes !== undefined ? String(notes).trim() : existing.notes,
        existing.id
      );
    }

    res.json({ expenses: getUserExpenses(db, req.user.id) });
  });

  app.delete('/api/expenses/:id', requireAuth, (req, res) => {
    const existing = db
      .prepare('SELECT * FROM expenses WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user.id);
    if (!existing) {
      return res.status(404).json({ error: 'Expense entry not found.' });
    }
    if (existing.source === 'order') {
      return res.status(400).json({
        error: 'Restaurant order transactions are tied to confirmed orders and cannot be deleted.',
      });
    }
    db.prepare('DELETE FROM expenses WHERE id = ?').run(existing.id);
    res.json({ expenses: getUserExpenses(db, req.user.id) });
  });

  // --- AI Recommendations & Weekly Meal Planner ---
  app.post('/api/recommendations/ai', requireAuth, async (req, res) => {
    try {
      const { mealSlot, dietaryPreference, preferredCuisines, maxPriceOverride } = req.body || {};
      const result = await generateAIMealRecommendations({
        user: req.userRow,
        mealSlot,
        dietaryPreference,
        preferredCuisines,
        maxPriceOverride,
      });
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message || 'Failed to generate recommendations.' });
    }
  });

  app.get('/api/recommendations/planner', requireAuth, (req, res) => {
    const { planMode = 'balanced', vegOnly = 'false', variation = '0' } = req.query;
    const plan = generateWeeklyMealPlan({
      user: req.userRow,
      planMode,
      vegOnly: vegOnly === 'true' || vegOnly === '1',
      variationSeed: Number(variation) || 0,
    });
    res.json(plan);
  });

  // Serve built frontend in production if dist exists
  const distDir = path.resolve(process.cwd(), 'dist');
  if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMainModule) {
  const PORT = Number(process.env.PORT || 3001);
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`BiteBalance API server listening on http://localhost:${PORT}`);
  });
}
