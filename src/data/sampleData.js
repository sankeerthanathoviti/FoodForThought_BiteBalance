export const FOOD_CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Other'];

export const CATEGORY_COLORS = {
  Breakfast: '#829B82',
  Lunch: '#B6C7B4',
  Dinner: '#D5CCB9',
  Snacks: '#9FA59F',
  Other: '#E6E0D4',
};

export const DEFAULT_BUDGET_SETTINGS = {
  studentName: 'Student',
  pocketMoney: 12000,
  monthlyBudget: 6000,
  alertsEnabled: true,
};

function toISODate(year, monthIndex, day) {
  const d = new Date(year, monthIndex, day);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dt = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dt}`;
}

export function createSampleExpenses(referenceDate = new Date()) {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const todayDay = referenceDate.getDate();

  const clampDay = (targetDay) => Math.max(1, Math.min(targetDay, todayDay));

  const currentMonthTemplates = [
    { name: 'Campus Canteen Poha & Chai', amount: 75, category: 'Breakfast', day: 1, notes: 'Before 9 AM lecture' },
    { name: 'Hostel Mess Special Thali', amount: 160, category: 'Lunch', day: 1, notes: 'Paneer & dal' },
    { name: 'Samosa & Filter Coffee', amount: 65, category: 'Snacks', day: 2, notes: 'Library break' },
    { name: 'South Indian Masala Dosa', amount: 120, category: 'Breakfast', day: 3, notes: 'Udupi Corner' },
    { name: 'Rajma Chawal Bowl', amount: 185, category: 'Lunch', day: 4, notes: 'Shared with roommate' },
    { name: 'Night Canteen Maggi & Egg Roll', amount: 140, category: 'Dinner', day: 5, notes: 'Late study session' },
    { name: 'Fresh Fruit & Oats Pack', amount: 260, category: 'Other', day: 6, notes: 'Weekly room groceries' },
    { name: 'Veg Biryani & Raita', amount: 240, category: 'Dinner', day: 7, notes: 'Weekend treat' },
    { name: 'Idli Vada Combo', amount: 90, category: 'Breakfast', day: 8, notes: 'Quick morning bite' },
    { name: 'Cold Coffee & Sandwich', amount: 175, category: 'Snacks', day: 9, notes: 'Campus cafe hangout' },
    { name: 'Chole Bhature Plate', amount: 150, category: 'Lunch', day: 10, notes: 'College street stall' },
    { name: 'Roti Sabzi Tiffin', amount: 210, category: 'Dinner', day: 11, notes: 'Homemade tiffin service' },
    { name: 'Peanut Butter & Whole Wheat Bread', amount: 295, category: 'Other', day: 12, notes: 'Hostel pantry stock' },
    { name: 'Paneer Wrap & Lemonade', amount: 220, category: 'Lunch', day: 13, notes: 'Between lab sessions' },
    { name: 'Masala Chai & Bun Maska', amount: 85, category: 'Snacks', day: 14, notes: 'Evening walk' },
    { name: 'Dal Khichdi & Curd', amount: 165, category: 'Dinner', day: 15, notes: 'Light dinner' },
    { name: 'Aloo Paratha & Curd', amount: 110, category: 'Breakfast', day: 17, notes: 'Morning canteen' },
    { name: 'Grilled Chicken Rice Bowl', amount: 290, category: 'Lunch', day: 19, notes: 'Post-gym meal' },
    { name: 'Momos & Iced Tea', amount: 160, category: 'Snacks', day: 21, notes: 'Club meeting snacks' },
    { name: 'Tandoori Roti & Dal Tadka', amount: 230, category: 'Dinner', day: 23, notes: 'Group dinner' },
    { name: 'Yogurt & Granola Cups', amount: 180, category: 'Breakfast', day: 25, notes: 'Quick desk breakfast' },
    { name: 'Mini Meal Box', amount: 195, category: 'Lunch', day: 27, notes: 'Exam prep week' },
  ];

  const currentExpenses = currentMonthTemplates
    .filter((item) => item.day <= todayDay || item.day <= 2)
    .map((item, idx) => ({
      id: `sample-cur-${idx + 1}`,
      name: item.name,
      amount: item.amount,
      category: item.category,
      date: toISODate(year, month, clampDay(item.day)),
      notes: item.notes,
    }));

  // Previous month realistic sample history so analytics & previous month filter work immediately
  const prevMonthDate = new Date(year, month - 1, 1);
  const py = prevMonthDate.getFullYear();
  const pm = prevMonthDate.getMonth();
  const prevDaysInMonth = new Date(py, pm + 1, 0).getDate();

  const prevMonthTemplates = [
    { name: 'Poha & Masala Tea', amount: 70, category: 'Breakfast', day: 2, notes: 'Morning start' },
    { name: 'Mess Lunch Pass Top-up', amount: 950, category: 'Lunch', day: 3, notes: 'Weekday lunches' },
    { name: 'Bhel Puri & Nimbu Pani', amount: 80, category: 'Snacks', day: 5, notes: 'Evening snack' },
    { name: 'Dosa Plaza Dinner', amount: 240, category: 'Dinner', day: 7, notes: 'Friday night' },
    { name: 'Bananas, Milk & Almonds', amount: 340, category: 'Other', day: 9, notes: 'Dorm essentials' },
    { name: 'Egg Bhurji & Pav', amount: 130, category: 'Breakfast', day: 11, notes: 'Weekend brunch' },
    { name: 'Paneer Tikka Roll', amount: 190, category: 'Lunch', day: 13, notes: 'Quick campus meal' },
    { name: 'Cappuccino & Cookie', amount: 210, category: 'Snacks', day: 15, notes: 'Group project cafe' },
    { name: 'North Indian Thali', amount: 260, category: 'Dinner', day: 18, notes: 'Dinner out' },
    { name: 'Omelette Toast', amount: 95, category: 'Breakfast', day: 20, notes: 'Morning canteen' },
    { name: 'Fried Rice & Manchurian', amount: 280, category: 'Dinner', day: 22, notes: 'Hostel night out' },
    { name: 'Samosa Chat', amount: 90, category: 'Snacks', day: 24, notes: 'Evening break' },
    { name: 'Curd Rice & Pickle', amount: 135, category: 'Lunch', day: 26, notes: 'Comfort lunch' },
    { name: 'Protein Bar & Fruit Juice', amount: 190, category: 'Other', day: Math.min(28, prevDaysInMonth), notes: 'Sports day' },
  ];

  const prevExpenses = prevMonthTemplates.map((item, idx) => ({
    id: `sample-prev-${idx + 1}`,
    name: item.name,
    amount: item.amount,
    category: item.category,
    date: toISODate(py, pm, Math.min(item.day, prevDaysInMonth)),
    notes: item.notes,
  }));

  return [...currentExpenses, ...prevExpenses].sort((a, b) => b.date.localeCompare(a.date));
}
