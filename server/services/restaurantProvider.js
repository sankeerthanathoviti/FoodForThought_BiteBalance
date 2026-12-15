import crypto from 'node:crypto';
import { getDb } from '../db.js';

export const PROVIDER_META = {
  integrationMode: 'mock_swiggy_partner',
  isLiveSwiggy: false,
  swiggyMcpAvailable: false,
  providerLabel: 'Demo Swiggy-Compatible Partner Ordering (Simulated)',
  disclaimer:
    'Live Swiggy MCP/ordering APIs are not connected in this environment. Orders and restaurant menus use realistic campus demo data through a Swiggy-ready adapter.',
};

export function getMonthBoundariesISO(referenceDate = new Date()) {
  const year = referenceDate.getFullYear();
  const monthIndex = referenceDate.getMonth();
  const start = new Date(year, monthIndex, 1);
  const end = new Date(year, monthIndex + 1, 0);
  const fmt = (dt) =>
    `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
      dt.getDate()
    ).padStart(2, '0')}`;
  return {
    startISO: fmt(start),
    endISO: fmt(end),
    todayISO: fmt(referenceDate),
    daysInMonth: end.getDate(),
    todayDay: referenceDate.getDate(),
  };
}

export function getUserMonthSpend(db, userId, referenceDate = new Date()) {
  const { startISO, endISO } = getMonthBoundariesISO(referenceDate);
  const row = db
    .prepare(
      `SELECT COALESCE(SUM(amount), 0) AS total
       FROM expenses
       WHERE user_id = ? AND date >= ? AND date <= ?`
    )
    .get(userId, startISO, endISO);
  return Number(row?.total || 0);
}

export function listRestaurants(filters = {}) {
  const db = getDb();
  const { search = '', cuisine = 'All', maxPrice = null, vegOnly = false } = filters;

  const restaurants = db.prepare('SELECT * FROM restaurants ORDER BY rating DESC, avg_meal_price ASC').all();
  const allItems = db.prepare('SELECT * FROM menu_items ORDER BY is_bestseller DESC, price ASC').all();

  const itemsByRest = new Map();
  for (const item of allItems) {
    if (!itemsByRest.has(item.restaurant_id)) itemsByRest.set(item.restaurant_id, []);
    itemsByRest.get(item.restaurant_id).push(item);
  }

  const q = String(search || '').trim().toLowerCase();

  const mapped = restaurants
    .map((r) => {
      const tags = JSON.parse(r.tags_json || '[]');
      const items = itemsByRest.get(r.id) || [];
      const matchingItems = items.filter((item) => {
        if (vegOnly && !item.is_veg) return false;
        if (maxPrice && item.price > Number(maxPrice)) return false;
        return true;
      });
      const under100Count = items.filter((i) => i.price <= 100 && (!vegOnly || i.is_veg)).length;
      const minPrice = items.length > 0 ? Math.min(...items.map((i) => i.price)) : r.avg_meal_price;

      return {
        ...r,
        tags,
        under100Count,
        minPrice,
        itemCount: items.length,
        matchingItemsCount: matchingItems.length,
        previewItems: matchingItems.slice(0, 3),
        allItems: items,
      };
    })
    .filter((r) => {
      if (cuisine && cuisine !== 'All' && r.cuisine !== cuisine) return false;
      if ((maxPrice || vegOnly) && r.matchingItemsCount === 0) return false;
      if (!q) return true;
      const inRest =
        r.name.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q));
      const inItems = r.allItems.some(
        (i) => i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q)
      );
      return inRest || inItems;
    })
    .map(({ allItems: _ignored, ...rest }) => rest);

  return mapped;
}

export function getRestaurantWithMenu(restaurantId) {
  const db = getDb();
  const restaurant = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(restaurantId);
  if (!restaurant) return null;

  const items = db
    .prepare('SELECT * FROM menu_items WHERE restaurant_id = ? ORDER BY is_bestseller DESC, price ASC')
    .all(restaurantId);

  return {
    ...restaurant,
    tags: JSON.parse(restaurant.tags_json || '[]'),
    menu: items,
  };
}

export function discoverAffordableMeals(filters = {}) {
  const db = getDb();
  const {
    maxPrice = 100,
    cuisine = 'All',
    category = 'All',
    vegOnly = false,
    combosOnly = false,
    search = '',
  } = filters;

  const rows = db
    .prepare(
      `SELECT m.*, r.name AS restaurant_name, r.rating AS restaurant_rating,
              r.delivery_time AS restaurant_delivery_time, r.location AS restaurant_location
       FROM menu_items m
       JOIN restaurants r ON r.id = m.restaurant_id
       ORDER BY m.price ASC, m.is_bestseller DESC`
    )
    .all();

  const q = String(search || '').trim().toLowerCase();
  const cap = maxPrice ? Number(maxPrice) : null;

  return rows.filter((item) => {
    if (cap && item.price > cap) return false;
    if (cuisine && cuisine !== 'All' && item.cuisine !== cuisine) return false;
    if (category && category !== 'All' && item.category !== category) return false;
    if (vegOnly && !item.is_veg) return false;
    if (combosOnly && !item.is_combo) return false;
    if (q) {
      const hay = `${item.name} ${item.description} ${item.restaurant_name} ${item.cuisine} ${item.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function getAffordableCombos(vegOnly = false) {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT m.*, r.name AS restaurant_name, r.rating AS restaurant_rating,
              r.delivery_time AS restaurant_delivery_time
       FROM menu_items m
       JOIN restaurants r ON r.id = m.restaurant_id
       WHERE m.is_combo = 1 AND m.price <= 140
       ORDER BY m.price ASC`
    )
    .all();
  return vegOnly ? rows.filter((r) => r.is_veg === 1) : rows;
}

export function syncDemoOrderStatuses(userId) {
  const db = getDb();
  const nowMs = Date.now();
  const activeOrders = db
    .prepare(
      `SELECT id, status, created_at FROM orders
       WHERE user_id = ? AND status IN ('Confirmed', 'Preparing')`
    )
    .all(userId);

  const updateStmt = db.prepare('UPDATE orders SET status = ? WHERE id = ?');
  for (const ord of activeOrders) {
    const createdMs = Date.parse(ord.created_at);
    if (Number.isNaN(createdMs)) continue;
    const elapsedSec = (nowMs - createdMs) / 1000;
    if (elapsedSec >= 180 && ord.status !== 'Delivered') {
      updateStmt.run('Delivered', ord.id);
    } else if (elapsedSec >= 45 && ord.status === 'Confirmed') {
      updateStmt.run('Preparing', ord.id);
    }
  }
}

export function placeOrder({
  userId,
  restaurantId,
  items,
  mealCategory = 'Lunch',
  deliveryNote = '',
  idempotencyKey,
}) {
  const db = getDb();

  if (!idempotencyKey || typeof idempotencyKey !== 'string') {
    const err = new Error('Missing checkout idempotency key.');
    err.status = 400;
    throw err;
  }

  if (!Array.isArray(items) || items.length === 0) {
    const err = new Error('Your cart is empty. Add at least one dish before placing an order.');
    err.status = 400;
    throw err;
  }

  const allowedCategories = ['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Other'];
  const normalizedCategory = allowedCategories.includes(mealCategory) ? mealCategory : 'Lunch';

  db.exec('BEGIN IMMEDIATE');
  try {
    // 1. Idempotency check prevents duplicate deductions on refresh/resubmit
    const existingOrder = db
      .prepare('SELECT * FROM orders WHERE user_id = ? AND idempotency_key = ?')
      .get(userId, idempotencyKey);

    if (existingOrder) {
      db.exec('COMMIT');
      return {
        order: {
          ...existingOrder,
          items: JSON.parse(existingOrder.items_json),
        },
        duplicate: true,
      };
    }

    // 2. Load user & restaurant
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (!user) {
      const err = new Error('User account not found.');
      err.status = 404;
      throw err;
    }

    if (!user.monthly_budget || user.monthly_budget <= 0) {
      const err = new Error('Please configure your monthly food budget in My Food Wallet before ordering.');
      err.status = 400;
      throw err;
    }

    const restaurant = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(restaurantId);
    if (!restaurant) {
      const err = new Error('Selected restaurant was not found.');
      err.status = 404;
      throw err;
    }

    // 3. Validate & price every cart item from authoritative DB menu
    const getMenuItem = db.prepare(
      'SELECT * FROM menu_items WHERE id = ? AND restaurant_id = ?'
    );

    const verifiedItems = [];
    let totalAmount = 0;

    for (const entry of items) {
      const qty = Math.floor(Number(entry.quantity || 0));
      if (!entry.itemId || qty <= 0 || qty > 25) {
        const err = new Error('Invalid item quantity in cart.');
        err.status = 400;
        throw err;
      }
      const dbItem = getMenuItem.get(entry.itemId, restaurantId);
      if (!dbItem) {
        const err = new Error('One or more items do not belong to the selected restaurant.');
        err.status = 400;
        throw err;
      }
      const lineTotal = dbItem.price * qty;
      totalAmount += lineTotal;
      verifiedItems.push({
        itemId: dbItem.id,
        name: dbItem.name,
        price: dbItem.price,
        quantity: qty,
        category: dbItem.category,
        is_veg: dbItem.is_veg,
      });
    }

    // 4. Validate sufficient food wallet balance
    const spentSoFar = getUserMonthSpend(db, userId);
    const remainingBalance = user.monthly_budget - spentSoFar;

    if (remainingBalance < totalAmount) {
      const shortfall = totalAmount - Math.max(0, remainingBalance);
      const err = new Error(
        `Insufficient food wallet balance. Order total is ₹${totalAmount}, but only ₹${Math.max(
          0,
          remainingBalance
        )} remains in your monthly food wallet (short by ₹${shortfall}).`
      );
      err.status = 409;
      err.code = 'INSUFFICIENT_WALLET_BALANCE';
      err.details = {
        remainingBalance: Math.max(0, remainingBalance),
        orderTotal: totalAmount,
        shortfall,
      };
      throw err;
    }

    // 5. Create order and linked automatic expense deduction atomically
    const now = new Date();
    const { todayISO } = getMonthBoundariesISO(now);
    const orderId = `ord-${crypto.randomUUID()}`;
    const orderCode = `BB-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowISO = now.toISOString();

    db.prepare(`
      INSERT INTO orders (
        id, order_code, user_id, restaurant_id, restaurant_name, provider,
        items_json, total_amount, meal_category, status, delivery_note,
        idempotency_key, order_date, created_at
      ) VALUES (?, ?, ?, ?, ?, 'mock_swiggy_partner', ?, ?, ?, 'Confirmed', ?, ?, ?, ?)
    `).run(
      orderId,
      orderCode,
      userId,
      restaurant.id,
      restaurant.name,
      JSON.stringify(verifiedItems),
      totalAmount,
      normalizedCategory,
      String(deliveryNote || '').trim().slice(0, 200),
      idempotencyKey,
      todayISO,
      nowISO
    );

    const summaryNames = verifiedItems
      .map((i) => `${i.name}${i.quantity > 1 ? ` ×${i.quantity}` : ''}`)
      .join(', ');

    const expenseId = `exp-${crypto.randomUUID()}`;
    db.prepare(`
      INSERT INTO expenses (
        id, user_id, order_id, name, amount, category, date, notes, source, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'order', ?)
    `).run(
      expenseId,
      userId,
      orderId,
      `${restaurant.name} — ${summaryNames}`,
      totalAmount,
      normalizedCategory,
      todayISO,
      `Order ${orderCode} (Demo Swiggy Partner)`,
      nowISO
    );

    db.exec('COMMIT');

    const createdOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    return {
      order: {
        ...createdOrder,
        items: verifiedItems,
      },
      duplicate: false,
    };
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore if already rolled back
    }
    throw err;
  }
}
