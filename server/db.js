import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { SEED_RESTAURANTS, SEED_MENU_ITEMS } from './seedData.js';

const DEFAULT_DB_PATH = path.resolve(process.cwd(), 'server', 'data', 'bitebalance.db');

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const expectedBuffer = Buffer.from(keyHex, 'hex');
  const actualBuffer = crypto.scryptSync(password, salt, 64);
  if (expectedBuffer.length !== actualBuffer.length) return false;
  return crypto.timingSafeEqual(expectedBuffer, actualBuffer);
}

let dbInstance = null;

export function getDb(dbPath = process.env.DB_PATH || DEFAULT_DB_PATH) {
  if (dbInstance) return dbInstance;

  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      pocket_money INTEGER NOT NULL DEFAULT 0,
      monthly_budget INTEGER NOT NULL DEFAULT 0,
      alerts_enabled INTEGER NOT NULL DEFAULT 1,
      budget_configured INTEGER NOT NULL DEFAULT 0,
      food_preference TEXT NOT NULL DEFAULT 'All',
      favorite_cuisines TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS restaurants (
      id TEXT PRIMARY KEY,
      source TEXT NOT NULL DEFAULT 'demo_swiggy_partner',
      external_id TEXT,
      name TEXT NOT NULL,
      cuisine TEXT NOT NULL,
      rating REAL NOT NULL,
      delivery_time TEXT NOT NULL,
      avg_meal_price INTEGER NOT NULL,
      is_budget_friendly INTEGER NOT NULL DEFAULT 1,
      location TEXT NOT NULL,
      description TEXT NOT NULL,
      image_theme TEXT NOT NULL,
      tags_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id TEXT PRIMARY KEY,
      restaurant_id TEXT NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price INTEGER NOT NULL,
      category TEXT NOT NULL,
      cuisine TEXT NOT NULL,
      is_veg INTEGER NOT NULL DEFAULT 1,
      is_combo INTEGER NOT NULL DEFAULT 0,
      is_bestseller INTEGER NOT NULL DEFAULT 0,
      prep_time TEXT NOT NULL,
      calories_label TEXT NOT NULL,
      image_theme TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_code TEXT NOT NULL,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      restaurant_id TEXT NOT NULL,
      restaurant_name TEXT NOT NULL,
      provider TEXT NOT NULL DEFAULT 'mock_swiggy_partner',
      items_json TEXT NOT NULL,
      total_amount INTEGER NOT NULL,
      meal_category TEXT NOT NULL,
      status TEXT NOT NULL,
      delivery_note TEXT NOT NULL DEFAULT '',
      idempotency_key TEXT NOT NULL,
      order_date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(user_id, idempotency_key)
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      order_id TEXT,
      name TEXT NOT NULL,
      amount INTEGER NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'order',
      created_at TEXT NOT NULL
    );
  `);

  seedRestaurantsAndMenus(db);
  seedDemoStudentIfMissing(db);

  dbInstance = db;
  return db;
}

function seedRestaurantsAndMenus(db) {
  const upsertRest = db.prepare(`
    INSERT INTO restaurants (
      id, source, external_id, name, cuisine, rating, delivery_time,
      avg_meal_price, is_budget_friendly, location, description, image_theme, tags_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      source = excluded.source,
      external_id = excluded.external_id,
      name = excluded.name,
      cuisine = excluded.cuisine,
      rating = excluded.rating,
      delivery_time = excluded.delivery_time,
      avg_meal_price = excluded.avg_meal_price,
      is_budget_friendly = excluded.is_budget_friendly,
      location = excluded.location,
      description = excluded.description,
      image_theme = excluded.image_theme,
      tags_json = excluded.tags_json
  `);

  const upsertItem = db.prepare(`
    INSERT INTO menu_items (
      id, restaurant_id, name, description, price, category, cuisine,
      is_veg, is_combo, is_bestseller, prep_time, calories_label, image_theme
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      restaurant_id = excluded.restaurant_id,
      name = excluded.name,
      description = excluded.description,
      price = excluded.price,
      category = excluded.category,
      cuisine = excluded.cuisine,
      is_veg = excluded.is_veg,
      is_combo = excluded.is_combo,
      is_bestseller = excluded.is_bestseller,
      prep_time = excluded.prep_time,
      calories_label = excluded.calories_label,
      image_theme = excluded.image_theme
  `);

  db.exec('BEGIN');
  try {
    for (const r of SEED_RESTAURANTS) {
      upsertRest.run(
        r.id,
        r.source,
        r.external_id,
        r.name,
        r.cuisine,
        r.rating,
        r.delivery_time,
        r.avg_meal_price,
        r.is_budget_friendly,
        r.location,
        r.description,
        r.image_theme,
        JSON.stringify(r.tags || [])
      );
    }
    for (const item of SEED_MENU_ITEMS) {
      upsertItem.run(
        item.id,
        item.restaurant_id,
        item.name,
        item.description,
        item.price,
        item.category,
        item.cuisine,
        item.is_veg,
        item.is_combo,
        item.is_bestseller,
        item.prep_time,
        item.calories_label,
        item.image_theme
      );
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function isoDate(year, monthIndex, day) {
  const d = new Date(year, monthIndex, day);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function seedDemoStudentIfMissing(db) {
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get('demo@bitebalance.in');
  if (existing) return;

  const userId = 'user-demo-student';
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayDay = now.getDate();

  const clampDay = (target) => Math.max(1, Math.min(target, todayDay));

  db.exec('BEGIN');
  try {
    db.prepare(`
      INSERT INTO users (
        id, full_name, email, password_hash, pocket_money, monthly_budget,
        alerts_enabled, budget_configured, food_preference, favorite_cuisines, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      userId,
      'Aarav Sharma',
      'demo@bitebalance.in',
      hashPassword('Demo@123'),
      12000,
      6000,
      1,
      1,
      'All',
      JSON.stringify(['South Indian', 'Homestyle Tiffin', 'North Indian']),
      now.toISOString()
    );

    const demoOrders = [
      {
        code: 'BB-1021',
        restId: 'rest-poha-paratha',
        restName: 'Poha & Paratha Point',
        category: 'Breakfast',
        day: 1,
        status: 'Delivered',
        items: [{ itemId: 'item-poha-chai', name: 'Indori Poha + Ginger Chai', price: 59, quantity: 1 }],
        total: 59,
      },
      {
        code: 'BB-1024',
        restId: 'rest-roti-ghar',
        restName: 'Roti Ghar Tiffin Service',
        category: 'Lunch',
        day: 2,
        status: 'Delivered',
        items: [{ itemId: 'item-student-thali', name: 'Student Economy Mini Thali', price: 99, quantity: 1 }],
        total: 99,
      },
      {
        code: 'BB-1028',
        restId: 'rest-chai-roll',
        restName: 'Chai & Roll Junction',
        category: 'Snacks',
        day: 4,
        status: 'Delivered',
        items: [{ itemId: 'item-samosa-chai', name: '2 Punjabi Samosas + Masala Chai', price: 55, quantity: 1 }],
        total: 55,
      },
      {
        code: 'BB-1031',
        restId: 'rest-campus-tadka',
        restName: 'Campus Tadka Kitchen',
        category: 'Dinner',
        day: 6,
        status: 'Delivered',
        items: [{ itemId: 'item-dal-tadka-roti', name: 'Dal Tadka + 3 Butter Rotis', price: 115, quantity: 1 }],
        total: 115,
      },
      {
        code: 'BB-1035',
        restId: 'rest-udupi-tiffin',
        restName: 'Udupi Tiffin Express',
        category: 'Breakfast',
        day: 8,
        status: 'Delivered',
        items: [{ itemId: 'item-masala-dosa', name: 'Classic Masala Dosa', price: 85, quantity: 1 }],
        total: 85,
      },
      {
        code: 'BB-1039',
        restId: 'rest-biryani-pack',
        restName: 'Biryani Express Student Pack',
        category: 'Lunch',
        day: 10,
        status: 'Delivered',
        items: [{ itemId: 'item-mini-veg-biryani', name: 'Mini Veg Dum Biryani + Raita', price: 99, quantity: 1 }],
        total: 99,
      },
      {
        code: 'BB-1042',
        restId: 'rest-noodle-hostel',
        restName: 'Noodle Box Hostel Hub',
        category: 'Dinner',
        day: 12,
        status: 'Delivered',
        items: [
          { itemId: 'item-hakka-noodles', name: 'Veg Street Hakka Noodles (Half)', price: 95, quantity: 1 },
          { itemId: 'item-veg-momos', name: 'Steamed Veg Momos (8 pcs)', price: 75, quantity: 1 },
        ],
        total: 170,
      },
      {
        code: 'BB-1046',
        restId: 'rest-greenbowl',
        restName: 'FreshBowl Campus Kitchen',
        category: 'Lunch',
        day: 14,
        status: 'Delivered',
        items: [{ itemId: 'item-paneer-rice-bowl', name: 'Herb Paneer & Jeera Rice Bowl', price: 139, quantity: 1 }],
        total: 139,
      },
    ].filter((o) => o.day <= todayDay || o.day <= 2);

    const prevMonth = new Date(year, month - 1, 1);
    const py = prevMonth.getFullYear();
    const pm = prevMonth.getMonth();
    const prevDays = new Date(py, pm + 1, 0).getDate();

    const prevOrders = [
      {
        code: 'BB-0981',
        restId: 'rest-udupi-tiffin',
        restName: 'Udupi Tiffin Express',
        category: 'Breakfast',
        day: 3,
        status: 'Delivered',
        items: [{ itemId: 'item-idli-vada', name: 'Steamed Idli Vada Combo (3 pcs)', price: 65, quantity: 1 }],
        total: 65,
      },
      {
        code: 'BB-0985',
        restId: 'rest-campus-tadka',
        restName: 'Campus Tadka Kitchen',
        category: 'Lunch',
        day: 7,
        status: 'Delivered',
        items: [{ itemId: 'item-rajma-chawal', name: 'Mini Rajma Chawal Bowl', price: 95, quantity: 2 }],
        total: 190,
      },
      {
        code: 'BB-0990',
        restId: 'rest-noodle-hostel',
        restName: 'Noodle Box Hostel Hub',
        category: 'Dinner',
        day: 12,
        status: 'Delivered',
        items: [{ itemId: 'item-fried-rice-manchurian', name: 'Fried Rice & Manchurian Combo', price: 135, quantity: 1 }],
        total: 135,
      },
      {
        code: 'BB-0994',
        restId: 'rest-chai-roll',
        restName: 'Chai & Roll Junction',
        category: 'Snacks',
        day: 16,
        status: 'Delivered',
        items: [{ itemId: 'item-egg-kathi-roll', name: 'Double Egg Kathi Roll', price: 85, quantity: 1 }],
        total: 85,
      },
      {
        code: 'BB-0998',
        restId: 'rest-roti-ghar',
        restName: 'Roti Ghar Tiffin Service',
        category: 'Dinner',
        day: 21,
        status: 'Delivered',
        items: [{ itemId: 'item-dal-khichdi', name: 'Comfort Dal Khichdi & Curd', price: 89, quantity: 1 }],
        total: 89,
      },
      {
        code: 'BB-1003',
        restId: 'rest-biryani-pack',
        restName: 'Biryani Express Student Pack',
        category: 'Dinner',
        day: Math.min(26, prevDays),
        status: 'Delivered',
        items: [{ itemId: 'item-chicken-biryani-mini', name: 'Student Chicken Dum Biryani Bowl', price: 165, quantity: 1 }],
        total: 165,
      },
    ];

    const insertOrder = db.prepare(`
      INSERT INTO orders (
        id, order_code, user_id, restaurant_id, restaurant_name, provider,
        items_json, total_amount, meal_category, status, delivery_note,
        idempotency_key, order_date, created_at
      ) VALUES (?, ?, ?, ?, ?, 'mock_swiggy_partner', ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertExpense = db.prepare(`
      INSERT INTO expenses (
        id, user_id, order_id, name, amount, category, date, notes, source, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'order', ?)
    `);

    demoOrders.forEach((o, idx) => {
      const id = `ord-demo-cur-${idx + 1}`;
      const dStr = isoDate(year, month, clampDay(o.day));
      const ts = `${dStr}T13:${String(10 + idx * 5).padStart(2, '0')}:00.000Z`;
      insertOrder.run(
        id,
        o.code,
        userId,
        o.restId,
        o.restName,
        JSON.stringify(o.items),
        o.total,
        o.category,
        o.status,
        'Hostel Block A Reception',
        `seed-cur-${o.code}`,
        dStr,
        ts
      );
      insertExpense.run(
        `exp-demo-cur-${idx + 1}`,
        userId,
        id,
        `${o.restName} — ${o.items.map((i) => `${i.name}${i.quantity > 1 ? ` ×${i.quantity}` : ''}`).join(', ')}`,
        o.total,
        o.category,
        dStr,
        `Order ${o.code} (Demo Swiggy Partner)`,
        ts
      );
    });

    prevOrders.forEach((o, idx) => {
      const id = `ord-demo-prev-${idx + 1}`;
      const dStr = isoDate(py, pm, o.day);
      const ts = `${dStr}T19:${String(15 + idx * 5).padStart(2, '0')}:00.000Z`;
      insertOrder.run(
        id,
        o.code,
        userId,
        o.restId,
        o.restName,
        JSON.stringify(o.items),
        o.total,
        o.category,
        o.status,
        'Main Gate Drop',
        `seed-prev-${o.code}`,
        dStr,
        ts
      );
      insertExpense.run(
        `exp-demo-prev-${idx + 1}`,
        userId,
        id,
        `${o.restName} — ${o.items.map((i) => `${i.name}${i.quantity > 1 ? ` ×${i.quantity}` : ''}`).join(', ')}`,
        o.total,
        o.category,
        dStr,
        `Order ${o.code} (Demo Swiggy Partner)`,
        ts
      );
    });

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function resetDbForTests() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
