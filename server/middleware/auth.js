import crypto from 'node:crypto';
import { getDb } from '../db.js';

export const SESSION_COOKIE_NAME = 'bb_session';
const SESSION_TTL_DAYS = 14;

export function parseCookies(cookieHeader = '') {
  const result = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

export function createSession(userId) {
  const db = getDb();
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  db.prepare(
    'INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
  ).run(token, userId, expiresAt.toISOString(), now.toISOString());

  return { token, expiresAt };
}

export function deleteSession(token) {
  if (!token) return;
  const db = getDb();
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

export function setSessionCookie(res, token, expiresAt) {
  const maxAge = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(
      token
    )}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`
  );
}

export function clearSessionCookie(res) {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
  );
}

export function sanitizeUser(row) {
  if (!row) return null;
  let favoriteCuisines = [];
  try {
    favoriteCuisines = JSON.parse(row.favorite_cuisines || '[]');
  } catch {
    favoriteCuisines = [];
  }
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    pocketMoney: Number(row.pocket_money || 0),
    monthlyBudget: Number(row.monthly_budget || 0),
    alertsEnabled: Boolean(row.alerts_enabled),
    budgetConfigured: Boolean(row.budget_configured),
    foodPreference: row.food_preference || 'All',
    favoriteCuisines,
    createdAt: row.created_at,
  };
}

export function requireAuth(req, res, next) {
  const cookies = parseCookies(req.headers.cookie || '');
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const token = cookies[SESSION_COOKIE_NAME] || bearerToken;

  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }

  const db = getDb();
  const session = db
    .prepare('SELECT token, user_id, expires_at FROM sessions WHERE token = ?')
    .get(token);

  if (!session) {
    return res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }

  if (Date.parse(session.expires_at) <= Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    clearSessionCookie(res);
    return res.status(401).json({ error: 'Session expired. Please log in again.' });
  }

  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(session.user_id);
  if (!userRow) {
    return res.status(401).json({ error: 'User account not found.' });
  }

  req.userRow = userRow;
  req.user = sanitizeUser(userRow);
  req.sessionToken = token;
  next();
}
