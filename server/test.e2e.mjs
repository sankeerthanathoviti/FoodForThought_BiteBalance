import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

process.env.DB_PATH = ':memory:';

const { createApp } = await import('./index.js');
const { resetDbForTests } = await import('./db.js');

async function startTestServer() {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return { server, baseUrl };
}

class CookieClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.cookie = '';
  }

  async req(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };
    if (this.cookie) {
      headers.Cookie = this.cookie;
    }
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers,
    });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) {
      const pair = setCookie.split(';')[0];
      if (pair.endsWith('=')) {
        this.cookie = '';
      } else {
        this.cookie = pair;
      }
    }
    const data = await res.json().catch(() => null);
    return { status: res.status, data };
  }
}

test('BiteBalance end-to-end auth, wallet setup, ordering, idempotency, AI & isolation', async (t) => {
  const { server, baseUrl } = await startTestServer();
  t.after(() => {
    server.close();
    resetDbForTests();
  });

  const client = new CookieClient(baseUrl);

  // 1. Health check
  const health = await client.req('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.ok, true);
  assert.equal(health.data.provider.isLiveSwiggy, false);

  // 2. Protected route blocks unauthenticated user
  const unauthMe = await client.req('/api/auth/me');
  assert.equal(unauthMe.status, 401);

  // 3. Signup validation & success
  const badSignup = await client.req('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Siddhi',
      email: 'siddhi@college.edu',
      password: 'secret12',
      confirmPassword: 'different',
    }),
  });
  assert.equal(badSignup.status, 400);

  const signup = await client.req('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Siddhi Kulkarni',
      email: 'siddhi@college.edu',
      password: 'Password@123',
      confirmPassword: 'Password@123',
    }),
  });
  assert.equal(signup.status, 201);
  assert.equal(signup.data.user.budgetConfigured, false);
  assert.equal(signup.data.orders.length, 0);

  // 4. Initial Food Wallet Setup
  const setup = await client.req('/api/wallet', {
    method: 'PATCH',
    body: JSON.stringify({
      pocketMoney: 12000,
      monthlyBudget: 6000,
      foodPreference: 'Veg',
    }),
  });
  assert.equal(setup.status, 200);
  assert.equal(setup.data.user.budgetConfigured, true);
  assert.equal(setup.data.user.monthlyBudget, 6000);
  assert.equal(setup.data.user.pocketMoney, 12000);

  // 5. Restaurant & Under ₹100 Meal Discovery
  const restList = await client.req('/api/restaurants?vegOnly=true');
  assert.equal(restList.status, 200);
  assert.ok(restList.data.restaurants.length >= 6);

  const affordable = await client.req('/api/meals/affordable?maxPrice=100&vegOnly=true');
  assert.equal(affordable.status, 200);
  assert.ok(affordable.data.meals.length >= 10);
  assert.ok(affordable.data.meals.every((m) => m.price <= 100 && m.is_veg === 1));

  // 6. AI Meal Recommendations & Weekly Planner
  const aiRes = await client.req('/api/recommendations/ai', {
    method: 'POST',
    body: JSON.stringify({ mealSlot: 'Lunch', dietaryPreference: 'Veg' }),
  });
  assert.equal(aiRes.status, 200);
  assert.ok(aiRes.data.recommendations.length > 0);
  assert.equal(aiRes.data.snapshot.remainingBalance, 6000);

  const plannerRes = await client.req('/api/recommendations/planner?planMode=ultra_saver&vegOnly=true');
  assert.equal(plannerRes.status, 200);
  assert.equal(plannerRes.data.days.length, 7);

  // 7. Place Order & Verify Automatic Wallet Deduction + Idempotency
  const idemKey = 'test-checkout-key-001';
  const order1 = await client.req('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      restaurantId: 'rest-roti-ghar',
      items: [{ itemId: 'item-student-thali', quantity: 1 }],
      mealCategory: 'Lunch',
      deliveryNote: 'Hostel Block C',
      idempotencyKey: idemKey,
    }),
  });
  assert.equal(order1.status, 201);
  assert.equal(order1.data.duplicate, false);
  assert.equal(order1.data.order.total_amount, 99);
  assert.equal(order1.data.expenses.length, 1);
  assert.equal(order1.data.expenses[0].amount, 99);

  // Duplicate submission with same idempotencyKey MUST NOT deduct again
  const orderDup = await client.req('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      restaurantId: 'rest-roti-ghar',
      items: [{ itemId: 'item-student-thali', quantity: 1 }],
      mealCategory: 'Lunch',
      deliveryNote: 'Hostel Block C',
      idempotencyKey: idemKey,
    }),
  });
  assert.equal(orderDup.status, 200);
  assert.equal(orderDup.data.duplicate, true);
  assert.equal(orderDup.data.expenses.length, 1);
  assert.equal(orderDup.data.orders.length, 1);

  // 8. Insufficient Balance Validation
  // Set budget to ₹150 (spent ₹99 -> ₹51 remaining)
  await client.req('/api/wallet', {
    method: 'PATCH',
    body: JSON.stringify({ pocketMoney: 12000, monthlyBudget: 150 }),
  });

  const overBudgetOrder = await client.req('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      restaurantId: 'rest-roti-ghar',
      items: [{ itemId: 'item-student-thali', quantity: 1 }], // ₹99 > ₹51 remaining
      mealCategory: 'Dinner',
      idempotencyKey: 'test-checkout-key-overbudget',
    }),
  });
  assert.equal(overBudgetOrder.status, 409);
  assert.equal(overBudgetOrder.data.code, 'INSUFFICIENT_WALLET_BALANCE');

  // 9. Advance Demo Order Status
  const adv = await client.req(`/api/orders/${order1.data.order.id}/advance-status`, {
    method: 'POST',
  });
  assert.equal(adv.status, 200);
  assert.equal(adv.data.orders[0].status, 'Preparing');

  // 10. Multi-user data isolation check
  const client2 = new CookieClient(baseUrl);
  const signup2 = await client2.req('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Rohan Mehta',
      email: 'rohan@college.edu',
      password: 'Password@123',
      confirmPassword: 'Password@123',
    }),
  });
  assert.equal(signup2.status, 201);
  const orders2 = await client2.req('/api/orders');
  assert.equal(orders2.status, 200);
  assert.equal(orders2.data.orders.length, 0);

  // 11. Logout invalidates session
  await client.req('/api/auth/logout', { method: 'POST' });
  const afterLogout = await client.req('/api/auth/me');
  assert.equal(afterLogout.status, 401);

  // 12. Re-login verifies password hash & restores persisted state
  const badLogin = await client.req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'siddhi@college.edu', password: 'WrongPassword' }),
  });
  assert.equal(badLogin.status, 401);

  const goodLogin = await client.req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'siddhi@college.edu', password: 'Password@123' }),
  });
  assert.equal(goodLogin.status, 200);
  assert.equal(goodLogin.data.orders.length, 1);
  assert.equal(goodLogin.data.expenses.length, 1);
});
