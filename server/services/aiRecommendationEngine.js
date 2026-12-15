import { getDb } from '../db.js';
import { getMonthBoundariesISO, getUserMonthSpend } from './restaurantProvider.js';

export function computeWalletSnapshot(db, user, referenceDate = new Date()) {
  const { daysInMonth, todayDay } = getMonthBoundariesISO(referenceDate);
  const totalSpent = getUserMonthSpend(db, user.id, referenceDate);
  const monthlyBudget = Math.max(0, Number(user.monthly_budget) || 0);
  const remainingBalance = monthlyBudget - totalSpent;
  const daysRemaining = Math.max(1, daysInMonth - todayDay + 1);
  const dailyAllowance = remainingBalance > 0 ? Math.round(remainingBalance / daysRemaining) : 0;
  const avgDailySpend = Math.round(totalSpent / Math.max(1, todayDay));

  return {
    monthlyBudget,
    totalSpent,
    remainingBalance,
    daysRemaining,
    daysInMonth,
    todayDay,
    dailyAllowance,
    avgDailySpend,
  };
}

function getUserOrderHistoryProfile(db, userId) {
  const orders = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 30')
    .all(userId);

  const cuisineCounts = {};
  const categoryCounts = {};
  const recentItemIds = new Set();
  let totalOrderValue = 0;

  for (const ord of orders) {
    totalOrderValue += Number(ord.total_amount || 0);
    categoryCounts[ord.meal_category] = (categoryCounts[ord.meal_category] || 0) + 1;

    let items = [];
    try {
      items = JSON.parse(ord.items_json || '[]');
    } catch {
      items = [];
    }

    const rest = db.prepare('SELECT cuisine FROM restaurants WHERE id = ?').get(ord.restaurant_id);
    if (rest?.cuisine) {
      cuisineCounts[rest.cuisine] = (cuisineCounts[rest.cuisine] || 0) + 1;
    }

    items.forEach((it, idx) => {
      if (orders.indexOf(ord) < 3 && idx >= 0) {
        recentItemIds.add(it.itemId);
      }
    });
  }

  const topOrderedCuisines = Object.entries(cuisineCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([cuisine]) => cuisine);

  return {
    orderCount: orders.length,
    avgOrderSpend: orders.length > 0 ? Math.round(totalOrderValue / orders.length) : 0,
    topOrderedCuisines,
    categoryCounts,
    recentItemIds,
  };
}

export async function generateAIMealRecommendations({
  user,
  mealSlot = 'All',
  dietaryPreference = null,
  preferredCuisines = null,
  maxPriceOverride = null,
}) {
  const db = getDb();
  const snapshot = computeWalletSnapshot(db, user);
  const history = getUserOrderHistoryProfile(db, user.id);

  let savedCuisines = [];
  try {
    savedCuisines = JSON.parse(user.favorite_cuisines || '[]');
  } catch {
    savedCuisines = [];
  }

  const effectiveDiet = dietaryPreference || user.food_preference || 'All';
  const effectiveCuisines =
    Array.isArray(preferredCuisines) && preferredCuisines.length > 0
      ? preferredCuisines
      : savedCuisines;

  // Smart target meal ceiling based on remaining wallet & days left
  const dailyLimit = snapshot.dailyAllowance;
  const tightMode = snapshot.remainingBalance <= 0 || dailyLimit <= 120;
  const smartMealTarget =
    maxPriceOverride && Number(maxPriceOverride) > 0
      ? Number(maxPriceOverride)
      : snapshot.remainingBalance <= 0
      ? 80
      : Math.max(65, Math.min(220, Math.round(dailyLimit * 0.72)));

  const items = db
    .prepare(
      `SELECT m.*, r.name AS restaurant_name, r.rating AS restaurant_rating,
              r.delivery_time AS restaurant_delivery_time, r.location AS restaurant_location
       FROM menu_items m
       JOIN restaurants r ON r.id = m.restaurant_id`
    )
    .all();

  const filtered = items.filter((item) => {
    if (effectiveDiet === 'Veg' && item.is_veg !== 1) return false;
    if (effectiveDiet === 'Non-Veg' && item.is_veg !== 0) return false;
    if (mealSlot && mealSlot !== 'All' && item.category !== mealSlot) return false;
    if (maxPriceOverride && item.price > Number(maxPriceOverride)) return false;
    return true;
  });

  const scored = filtered.map((item) => {
    let score = 50;
    const reasons = [];

    // 1. Budget & remaining runway alignment (strongest factor)
    if (snapshot.remainingBalance > 0 && item.price <= snapshot.remainingBalance) {
      if (item.price <= smartMealTarget) {
        score += 28;
        if (item.price <= 100) {
          reasons.push(`Under ₹100 (${`₹${item.price}`}) — preserves your ${`₹${snapshot.dailyAllowance}`}/day runway`);
        } else {
          reasons.push(`Fits safely within your ${`₹${smartMealTarget}`} per-meal comfort target`);
        }
      } else if (item.price <= dailyLimit) {
        score += 12;
        reasons.push(`Within your ${`₹${dailyLimit}`}/day allowance`);
      } else {
        score -= 22;
      }
    } else if (item.price <= 99) {
      score += 10;
      reasons.push('Lowest-cost under-₹100 pick to minimize overspend');
    } else {
      score -= 35;
    }

    // 2. Cuisine preference & past order affinity
    if (effectiveCuisines.includes(item.cuisine)) {
      score += 18;
      reasons.push(`Matches your ${item.cuisine} preference`);
    } else if (history.topOrderedCuisines.includes(item.cuisine)) {
      score += 12;
      reasons.push(`Popular in your past ${item.cuisine} orders`);
    }

    // 3. Value combo / bestseller boost
    if (item.is_combo) {
      score += 8;
      reasons.push('Complete value combo');
    }
    if (item.is_bestseller) {
      score += 6;
    }

    // 4. Rating boost
    score += Math.round((item.restaurant_rating - 4.0) * 10);

    // 5. Diversity penalty if ordered in last 3 orders
    if (history.recentItemIds.has(item.id)) {
      score -= 10;
    } else if (history.orderCount > 0) {
      score += 4;
    }

    const postOrderRemaining = snapshot.remainingBalance - item.price;
    const newDailyAllowance =
      postOrderRemaining > 0
        ? Math.round(postOrderRemaining / snapshot.daysRemaining)
        : 0;

    return {
      ...item,
      matchScore: Math.max(10, Math.min(99, score)),
      reasons: reasons.slice(0, 3),
      postOrderRemaining,
      newDailyAllowance,
      fitsWallet: snapshot.remainingBalance >= item.price,
    };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore || a.price - b.price);
  const topPicks = scored.slice(0, 8);

  // Build personalized advisor summary
  let budgetHeadline = '';
  if (snapshot.monthlyBudget <= 0) {
    budgetHeadline = 'Configure your monthly food budget to unlock exact daily spending targets.';
  } else if (snapshot.remainingBalance <= 0) {
    budgetHeadline =
      'Your monthly food wallet is exhausted. Prioritizing ultra-affordable meals under ₹80 until you adjust your budget.';
  } else if (tightMode) {
    budgetHeadline = `Tight runway: ₹${snapshot.remainingBalance} left for ${snapshot.daysRemaining} day${
      snapshot.daysRemaining === 1 ? '' : 's'
    } (₹${snapshot.dailyAllowance}/day). Prioritizing filling meals under ₹100.`;
  } else {
    budgetHeadline = `You have ₹${snapshot.remainingBalance} remaining for ${snapshot.daysRemaining} day${
      snapshot.daysRemaining === 1 ? '' : 's'
    }. Staying near ₹${smartMealTarget}/meal leaves a healthy buffer.`;
  }

  let engineUsed = 'structured_budget_engine';
  let aiCoachNote = null;

  // Optional secure LLM enhancement if OPENAI_API_KEY is configured in environment
  if (process.env.OPENAI_API_KEY && topPicks.length > 0) {
    try {
      const prompt = `You are BiteBalance AI, a student food budget coach in India.
User remaining food budget: ₹${snapshot.remainingBalance} for ${snapshot.daysRemaining} days (₹${snapshot.dailyAllowance}/day).
Average daily spend so far: ₹${snapshot.avgDailySpend}/day.
Dietary preference: ${effectiveDiet}. Preferred cuisines: ${effectiveCuisines.join(', ') || 'Open'}.
Top recommended menu options: ${topPicks
        .slice(0, 4)
        .map((p) => `${p.name} (₹${p.price}, ${p.restaurant_name})`)
        .join('; ')}.
Give 2 concise, practical sentences advising how to pick among these to stay under budget this week.`;

      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 120,
          temperature: 0.5,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        const text = data?.choices?.[0]?.message?.content?.trim();
        if (text) {
          aiCoachNote = text;
          engineUsed = 'llm_hybrid';
        }
      }
    } catch {
      // Fallback silently to structured recommendation engine
    }
  }

  if (!aiCoachNote) {
    if (snapshot.avgDailySpend > snapshot.dailyAllowance && snapshot.remainingBalance > 0) {
      aiCoachNote = `Your current spend pace (₹${snapshot.avgDailySpend}/day) is above your ₹${snapshot.dailyAllowance}/day limit. Choosing a ₹${topPicks[0]?.price || 85} meal like "${topPicks[0]?.name || 'Mini Thali'}" today keeps your month-end buffer intact.`;
    } else if (history.orderCount > 0 && history.topOrderedCuisines.length > 0) {
      aiCoachNote = `Based on your ${history.orderCount} past order(s) and love for ${history.topOrderedCuisines[0]}, we ranked high-satiety options under ₹${smartMealTarget} so you enjoy familiar flavors without overspending.`;
    } else {
      aiCoachNote = `Starting smart with combos under ₹100 early in the month builds a natural cushion for exam weeks and weekend treats.`;
    }
  }

  return {
    engineUsed,
    snapshot,
    smartMealTarget,
    budgetHeadline,
    aiCoachNote,
    profile: {
      dietaryPreference: effectiveDiet,
      preferredCuisines: effectiveCuisines,
      pastCuisines: history.topOrderedCuisines,
      orderCount: history.orderCount,
    },
    recommendations: topPicks,
  };
}

const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const PLAN_SLOTS = ['Breakfast', 'Lunch', 'Snacks', 'Dinner'];

export function generateWeeklyMealPlan({
  user,
  planMode = 'balanced',
  vegOnly = false,
  variationSeed = 0,
}) {
  const db = getDb();
  const snapshot = computeWalletSnapshot(db, user);

  const dailyTarget =
    planMode === 'ultra_saver'
      ? 230
      : planMode === 'daily_limit' && snapshot.dailyAllowance > 0
      ? Math.max(180, snapshot.dailyAllowance)
      : 320;

  const slotMaxByMode =
    planMode === 'ultra_saver'
      ? { Breakfast: 70, Lunch: 99, Snacks: 65, Dinner: 95 }
      : planMode === 'daily_limit' && snapshot.dailyAllowance > 0 && snapshot.dailyAllowance < 260
      ? { Breakfast: 75, Lunch: 100, Snacks: 65, Dinner: 100 }
      : { Breakfast: 90, Lunch: 140, Snacks: 85, Dinner: 140 };

  const allItems = db
    .prepare(
      `SELECT m.*, r.name AS restaurant_name, r.rating AS restaurant_rating
       FROM menu_items m
       JOIN restaurants r ON r.id = m.restaurant_id
       ORDER BY m.price ASC`
    )
    .all()
    .filter((item) => (!vegOnly ? true : item.is_veg === 1));

  const bySlot = {};
  for (const slot of PLAN_SLOTS) {
    const cap = slotMaxByMode[slot];
    let pool = allItems.filter((i) => i.category === slot && i.price <= cap);
    if (pool.length === 0) {
      pool = allItems.filter((i) => i.category === slot);
    }
    if (pool.length === 0) {
      pool = allItems.filter((i) => i.price <= 100);
    }
    bySlot[slot] = pool;
  }

  let weeklyCost = 0;
  const days = WEEK_DAYS.map((dayName, dayIdx) => {
    const meals = {};
    let dayCost = 0;

    PLAN_SLOTS.forEach((slot, slotIdx) => {
      const pool = bySlot[slot];
      const pickIndex = (dayIdx * 3 + slotIdx + Number(variationSeed || 0)) % pool.length;
      const chosen = pool[pickIndex];
      meals[slot] = chosen;
      dayCost += chosen ? chosen.price : 0;
    });

    weeklyCost += dayCost;
    return {
      day: dayName,
      meals,
      dayTotal: dayCost,
      withinDailyTarget: dayCost <= dailyTarget,
    };
  });

  return {
    planMode,
    dailyTarget,
    weeklyCost,
    avgDayCost: Math.round(weeklyCost / 7),
    remainingBalance: snapshot.remainingBalance,
    dailyAllowance: snapshot.dailyAllowance,
    days,
  };
}
