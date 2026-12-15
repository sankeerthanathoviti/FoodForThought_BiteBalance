import { FOOD_CATEGORIES } from '../data/sampleData.js';

export function formatINR(amount) {
  const num = Number(amount) || 0;
  const isNegative = num < 0;
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(Math.abs(Math.round(num)));
  return `${isNegative ? '-' : ''}₹${formatted}`;
}

export function formatDateShort(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getTodayISO(referenceDate = new Date()) {
  const y = referenceDate.getFullYear();
  const m = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const d = String(referenceDate.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMonthBoundaries(year, monthIndex) {
  const start = new Date(year, monthIndex, 1);
  const end = new Date(year, monthIndex + 1, 0);
  const format = (dt) => {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };
  return {
    startISO: format(start),
    endISO: format(end),
    daysInMonth: end.getDate(),
  };
}

export function filterExpensesByRange(expenses, startISO, endISO) {
  return expenses.filter((exp) => {
    if (!exp.date) return false;
    if (startISO && exp.date < startISO) return false;
    if (endISO && exp.date > endISO) return false;
    return true;
  });
}

export function calculateBudgetMetrics(expenses, monthlyBudget, referenceDate = new Date()) {
  const year = referenceDate.getFullYear();
  const monthIndex = referenceDate.getMonth();
  const todayDay = referenceDate.getDate();
  const { startISO, endISO, daysInMonth } = getMonthBoundaries(year, monthIndex);

  const monthExpenses = filterExpensesByRange(expenses, startISO, endISO);
  const totalSpent = monthExpenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const budget = Math.max(0, Number(monthlyBudget) || 0);
  const remainingBalance = budget - totalSpent;

  // Days remaining including today so today's allowance is actionable
  const daysRemaining = Math.max(1, daysInMonth - todayDay + 1);
  const daysElapsed = Math.max(1, todayDay);

  const dailyAllowance = remainingBalance > 0 ? remainingBalance / daysRemaining : 0;
  const utilizationPercent = budget > 0 ? (totalSpent / budget) * 100 : totalSpent > 0 ? 100 : 0;
  const remainingPercent = budget > 0 ? Math.max(0, ((budget - totalSpent) / budget) * 100) : 0;

  const avgDailySpend = totalSpent / daysElapsed;
  const idealDailySpend = budget / daysInMonth;
  const projectedMonthSpend = avgDailySpend * daysInMonth;
  const likelyToExceed = budget > 0 && (projectedMonthSpend > budget || totalSpent > budget);

  let trackStatus = 'on_track';
  let trackMessage = 'You are pacing well within your monthly food budget.';

  if (budget <= 0) {
    trackStatus = 'setup';
    trackMessage = 'Set a monthly food budget in My Food Wallet to track your pace.';
  } else if (remainingBalance <= 0) {
    trackStatus = 'exhausted';
    trackMessage =
      remainingBalance < 0
        ? `You are ${formatINR(Math.abs(remainingBalance))} over your monthly food budget.`
        : 'You have used 100% of your monthly food budget.';
  } else if (utilizationPercent >= 90) {
    trackStatus = 'tight';
    trackMessage = `Tight runway: keep daily spending under ${formatINR(dailyAllowance)} for the next ${daysRemaining} day${daysRemaining === 1 ? '' : 's'}.`;
  } else if (avgDailySpend > idealDailySpend * 1.1) {
    trackStatus = 'ahead';
    trackMessage = `Spending is slightly faster than your ideal ${formatINR(idealDailySpend)}/day pace. Aim for ${formatINR(dailyAllowance)}/day.`;
  } else {
    trackStatus = 'on_track';
    trackMessage = `Right on track! You can comfortably spend up to ${formatINR(dailyAllowance)}/day.`;
  }

  return {
    monthExpenses,
    totalSpent,
    monthlyBudget: budget,
    remainingBalance,
    daysInMonth,
    daysElapsed,
    daysRemaining,
    dailyAllowance,
    utilizationPercent,
    remainingPercent,
    avgDailySpend,
    idealDailySpend,
    projectedMonthSpend,
    likelyToExceed,
    trackStatus,
    trackMessage,
  };
}

export function getAlertState(utilizationPercent, monthlyBudget) {
  if (!monthlyBudget || monthlyBudget <= 0) {
    return null;
  }
  if (utilizationPercent >= 100) {
    return {
      level: 'danger',
      threshold: 100,
      title: 'Monthly Food Budget Exhausted',
      message:
        utilizationPercent > 100
          ? `You have crossed 100% (${utilizationPercent.toFixed(0)}%) of your monthly food budget. Pause non-essential eating out or adjust your wallet.`
          : 'You have reached 100% of your monthly food budget for this month.',
    };
  }
  if (utilizationPercent >= 90) {
    return {
      level: 'danger',
      threshold: 90,
      title: 'Critical Budget Warning (90%+ Used)',
      message: `You have used ${utilizationPercent.toFixed(0)}% of your food budget. Keep meals minimal and stick to your daily allowance.`,
    };
  }
  if (utilizationPercent >= 70) {
    return {
      level: 'warning',
      threshold: 70,
      title: 'Gentle Spending Reminder (70%+ Used)',
      message: `You have utilized ${utilizationPercent.toFixed(0)}% of your food budget. Cooking or opting for mess meals can stretch your balance.`,
    };
  }
  return null;
}

export function buildAnalyticsData(filteredExpenses) {
  // Category breakdown
  const categoryMap = {};
  FOOD_CATEGORIES.forEach((cat) => {
    categoryMap[cat] = 0;
  });
  filteredExpenses.forEach((exp) => {
    const cat = FOOD_CATEGORIES.includes(exp.category) ? exp.category : 'Other';
    categoryMap[cat] += Number(exp.amount || 0);
  });

  const totalAmount = filteredExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const categoryBreakdown = FOOD_CATEGORIES.map((cat) => ({
    name: cat,
    value: categoryMap[cat],
    percentage: totalAmount > 0 ? Math.round((categoryMap[cat] / totalAmount) * 100) : 0,
  }));

  // Daily breakdown sorted chronologically
  const dailyMap = {};
  filteredExpenses.forEach((exp) => {
    if (!dailyMap[exp.date]) {
      dailyMap[exp.date] = 0;
    }
    dailyMap[exp.date] += Number(exp.amount || 0);
  });

  const dailySeries = Object.keys(dailyMap)
    .sort()
    .map((iso) => {
      const [, m, d] = iso.split('-').map(Number);
      const label = new Date(2026, m - 1, d).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      });
      return {
        date: iso,
        label,
        amount: dailyMap[iso],
      };
    });

  // Weekly breakdown (Week 1: 1-7, Week 2: 8-14, Week 3: 15-21, Week 4: 22-28, Week 5: 29-31)
  const weeklyBuckets = [
    { week: 'Week 1', range: 'Days 1–7', amount: 0 },
    { week: 'Week 2', range: 'Days 8–14', amount: 0 },
    { week: 'Week 3', range: 'Days 15–21', amount: 0 },
    { week: 'Week 4', range: 'Days 22–28', amount: 0 },
    { week: 'Week 5', range: 'Days 29–31', amount: 0 },
  ];

  filteredExpenses.forEach((exp) => {
    const dayNum = Number(exp.date.split('-')[2] || 1);
    const idx = Math.min(4, Math.floor((dayNum - 1) / 7));
    weeklyBuckets[idx].amount += Number(exp.amount || 0);
  });

  return {
    totalAmount,
    categoryBreakdown,
    dailySeries,
    weeklySeries: weeklyBuckets,
  };
}

export function buildBudgetInsights(metrics) {
  const {
    monthExpenses,
    totalSpent,
    monthlyBudget,
    avgDailySpend,
    dailyAllowance,
    remainingPercent,
    projectedMonthSpend,
    likelyToExceed,
  } = metrics;

  // Highest spending day
  const dayTotals = {};
  monthExpenses.forEach((exp) => {
    dayTotals[exp.date] = (dayTotals[exp.date] || 0) + Number(exp.amount || 0);
  });

  let highestDay = null;
  Object.entries(dayTotals).forEach(([date, amount]) => {
    if (!highestDay || amount > highestDay.amount) {
      highestDay = { date, amount };
    }
  });

  // Most expensive category
  const catTotals = {};
  monthExpenses.forEach((exp) => {
    catTotals[exp.category] = (catTotals[exp.category] || 0) + Number(exp.amount || 0);
  });

  let topCategory = null;
  Object.entries(catTotals).forEach(([category, amount]) => {
    if (!topCategory || amount > topCategory.amount) {
      topCategory = {
        category,
        amount,
        share: totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0,
      };
    }
  });

  // Tailored student recommendations based on actual spending & order history
  const recommendations = [];
  const highValueOrders = monthExpenses.filter((e) => Number(e.amount || 0) >= 160);
  const under100Count = monthExpenses.filter((e) => Number(e.amount || 0) <= 100).length;

  if (monthExpenses.length === 0) {
    recommendations.push({
      title: 'Start with affordable meals under ₹100',
      detail: 'Place your first campus meal order to unlock personalized spending forecasts and daily allowance pacing.',
      actionPage: 'affordable',
      actionLabel: 'Explore Under ₹100 Meals',
    });
    recommendations.push({
      title: 'Keep a small buffer for exam weeks',
      detail: 'Reserving 10% of your monthly food wallet gives you cushion for late-night study snacks.',
      actionPage: 'ai-planner',
      actionLabel: 'Open AI Meal Advisor',
    });
  } else {
    if (dailyAllowance > 0 && avgDailySpend > dailyAllowance) {
      recommendations.push({
        title: 'Your average daily spending is higher than your recommended limit',
        detail: `You are averaging ${formatINR(avgDailySpend)}/day against a recommended limit of ${formatINR(dailyAllowance)}/day. Switching your next 2–3 orders to under-₹100 combos will rebalance your month.`,
        actionPage: 'affordable',
        actionLabel: 'Browse Under ₹100 Meals',
      });
    } else if (likelyToExceed && monthlyBudget > 0) {
      recommendations.push({
        title: 'Slow down daily meal pace',
        detail: `At ${formatINR(avgDailySpend)}/day, your projected spend (${formatINR(projectedMonthSpend)}) exceeds your ${formatINR(monthlyBudget)} budget. Use AI meal picks to stay on track.`,
        actionPage: 'ai-planner',
        actionLabel: 'Get AI Budget Picks',
      });
    } else if (monthlyBudget > 0) {
      recommendations.push({
        title: 'Maintain your steady balance',
        detail: `Your projected month-end spend is ${formatINR(projectedMonthSpend)}, keeping you safely inside your ${formatINR(monthlyBudget)} budget with ~${formatINR(monthlyBudget - projectedMonthSpend)} saved.`,
        actionPage: 'ai-planner',
        actionLabel: 'See Weekly Planner',
      });
    }

    if (highValueOrders.length >= 2) {
      recommendations.push({
        title: 'Reduce unnecessary high-value orders',
        detail: `You have ${highValueOrders.length} orders of ₹160 or more this month. Replacing just two of those with ₹85–₹99 student combos saves over ${formatINR(140)}.`,
        actionPage: 'affordable',
        actionLabel: 'View Budget Combos',
      });
    } else if (under100Count < Math.ceil(monthExpenses.length / 2)) {
      recommendations.push({
        title: 'Explore affordable meals under ₹100',
        detail: `Only ${under100Count} of your ${monthExpenses.length} orders were under ₹100. Adding budget bowls and tiffins stretches your wallet into the final week.`,
        actionPage: 'affordable',
        actionLabel: 'Discover Under ₹100',
      });
    }

    if (topCategory && topCategory.share >= 35) {
      const tipByCat = {
        Snacks: 'Cafe snacks and coffee add up fast—try ₹49–₹59 chai & poha combos instead of pricey cafe drinks.',
        Dinner: 'Dinner is your largest food category. Choosing ₹82–₹99 tiffin boxes or khichdi bowls cuts dinner spend by 25%.',
        Lunch: 'Lunch takes the biggest slice of your wallet. Mini thalis and rajma bowls under ₹99 keep afternoon costs steady.',
        Breakfast: 'Breakfast is leading your spend. Idli combos (₹65) or Indori poha (₹59) give solid morning energy under budget.',
        Other: 'Miscellaneous food items lead your spend—planning meals weekly helps prevent impulse orders.',
      };
      recommendations.push({
        title: `Watch your ${topCategory.category} spending (${topCategory.share}% of total)`,
        detail: tipByCat[topCategory.category] || 'Review recurring items in your top category for easy savings.',
      });
    }

    if (highestDay && monthlyBudget > 0 && highestDay.amount > monthlyBudget * 0.1) {
      recommendations.push({
        title: 'Balance out high-spend days',
        detail: `Your peak day (${formatDateShort(highestDay.date)}) cost ${formatINR(highestDay.amount)}. Follow a treat day with two lighter under-₹100 days to stay even.`,
      });
    }

    recommendations.push({
      title: 'Keep a small buffer for exam weeks',
      detail: 'Saving ~10% of your monthly food wallet gives you stress-free room for late-night rolls and chai during submissions.',
    });
  }

  return {
    highestDay,
    topCategory,
    avgDailySpend,
    remainingPercent,
    projectedMonthSpend,
    likelyToExceed,
    recommendations,
  };
}
