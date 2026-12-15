async function request(path, options = {}) {
  const res = await fetch(path, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = data?.code;
    err.details = data?.details;
    throw err;
  }

  return data;
}

export const api = {
  getMe: () => request('/api/auth/me'),
  signup: (payload) =>
    request('/api/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),

  updateWallet: (payload) =>
    request('/api/wallet', { method: 'PATCH', body: JSON.stringify(payload) }),

  listRestaurants: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.cuisine && params.cuisine !== 'All') qs.set('cuisine', params.cuisine);
    if (params.maxPrice) qs.set('maxPrice', String(params.maxPrice));
    if (params.vegOnly) qs.set('vegOnly', 'true');
    const query = qs.toString();
    return request(`/api/restaurants${query ? `?${query}` : ''}`);
  },

  getRestaurant: (id) => request(`/api/restaurants/${encodeURIComponent(id)}`),

  getAffordableMeals: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.maxPrice) qs.set('maxPrice', String(params.maxPrice));
    if (params.cuisine && params.cuisine !== 'All') qs.set('cuisine', params.cuisine);
    if (params.category && params.category !== 'All') qs.set('category', params.category);
    if (params.vegOnly) qs.set('vegOnly', 'true');
    if (params.combosOnly) qs.set('combosOnly', 'true');
    if (params.search) qs.set('search', params.search);
    const query = qs.toString();
    return request(`/api/meals/affordable${query ? `?${query}` : ''}`);
  },

  listOrders: () => request('/api/orders'),
  placeOrder: (payload) =>
    request('/api/orders', { method: 'POST', body: JSON.stringify(payload) }),
  advanceOrderStatus: (orderId) =>
    request(`/api/orders/${encodeURIComponent(orderId)}/advance-status`, {
      method: 'POST',
    }),

  addManualExpense: (payload) =>
    request('/api/expenses', { method: 'POST', body: JSON.stringify(payload) }),
  updateExpense: (id, payload) =>
    request(`/api/expenses/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteExpense: (id) =>
    request(`/api/expenses/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getAIRecommendations: (payload = {}) =>
    request('/api/recommendations/ai', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getWeeklyPlanner: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.planMode) qs.set('planMode', params.planMode);
    if (params.vegOnly) qs.set('vegOnly', 'true');
    if (params.variation !== undefined) qs.set('variation', String(params.variation));
    return request(`/api/recommendations/planner?${qs.toString()}`);
  },
};
