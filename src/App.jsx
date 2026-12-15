import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Menu, X, CheckCircle2, ShoppingBag, AlertTriangle } from 'lucide-react';
import { api } from './services/api';
import { calculateBudgetMetrics, formatINR } from './utils/budgetUtils';
import { BrandLogo } from './components/FoodVisual';
import LandingPage from './components/LandingPage';
import { LoginPage, SignupPage } from './components/AuthPages';
import InitialBudgetSetup from './components/InitialBudgetSetup';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import RestaurantDiscovery from './components/RestaurantDiscovery';
import AffordableMeals from './components/AffordableMeals';
import AIMealPlanner from './components/AIMealPlanner';
import OrderHistory from './components/OrderHistory';
import FoodWallet from './components/FoodWallet';
import { ExpenseForm } from './components/AddExpense';
import SpendingHistory from './components/SpendingHistory';
import BudgetInsights from './components/BudgetInsights';
import Settings from './components/Settings';
import CartDrawer from './components/CartDrawer';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  restaurants: 'Restaurants & Menu',
  affordable: 'Under ₹100 Meals',
  'ai-planner': 'AI Meal Advisor',
  orders: 'Order History',
  wallet: 'My Food Wallet',
  history: 'Spending History',
  insights: 'Budget Insights',
  settings: 'Settings',
};

const PROTECTED_PAGES = new Set(Object.keys(PAGE_TITLES));
const PUBLIC_VIEWS = new Set(['landing', 'login', 'signup']);

function getInitialRoute() {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!path) return 'landing';
  if (PUBLIC_VIEWS.has(path) || PROTECTED_PAGES.has(path)) return path;
  return 'landing';
}

export default function App() {
  const [authChecking, setAuthChecking] = useState(true);
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [expenses, setExpenses] = useState([]);

  const [publicView, setPublicView] = useState(() => {
    const r = getInitialRoute();
    return PUBLIC_VIEWS.has(r) ? r : 'landing';
  });

  const [activePage, setActivePage] = useState(() => {
    const r = getInitialRoute();
    return PROTECTED_PAGES.has(r) ? r : 'dashboard';
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState({ restaurantId: null, restaurantName: '', items: [] });
  const [pendingSwitchItem, setPendingSwitchItem] = useState(null);

  const [editingExpense, setEditingExpense] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    window.clearTimeout(window.__bitebalanceToastTimer);
    window.__bitebalanceToastTimer = window.setTimeout(() => {
      setToastMessage('');
    }, 3400);
  }, []);

  // Sync URL cleanly on route changes
  const navigateTo = useCallback((target) => {
    if (PUBLIC_VIEWS.has(target)) {
      setPublicView(target);
      const nextUrl = target === 'landing' ? '/' : `/${target}`;
      if (window.location.pathname !== nextUrl) {
        window.history.pushState({ view: target }, '', nextUrl);
      }
      return;
    }

    if (PROTECTED_PAGES.has(target)) {
      setActivePage(target);
      const nextUrl = `/${target}`;
      if (window.location.pathname !== nextUrl) {
        window.history.pushState({ view: target }, '', nextUrl);
      }
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const r = getInitialRoute();
      if (PUBLIC_VIEWS.has(r)) setPublicView(r);
      if (PROTECTED_PAGES.has(r)) setActivePage(r);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Load current session from backend on startup
  useEffect(() => {
    let active = true;
    api
      .getMe()
      .then((res) => {
        if (!active) return;
        setUser(res.user);
        setOrders(res.orders || []);
        setExpenses(res.expenses || []);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
      })
      .finally(() => {
        if (active) setAuthChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Load user-specific cart from localStorage when user changes
  useEffect(() => {
    if (!user?.id) {
      setCart({ restaurantId: null, restaurantName: '', items: [] });
      return;
    }
    try {
      const saved = window.localStorage.getItem(`bitebalance_cart_${user.id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.items)) {
          setCart(parsed);
          return;
        }
      }
    } catch {
      // ignore invalid cart storage
    }
    setCart({ restaurantId: null, restaurantName: '', items: [] });
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    try {
      window.localStorage.setItem(`bitebalance_cart_${user.id}`, JSON.stringify(cart));
    } catch {
      // ignore storage quota
    }
  }, [user?.id, cart]);

  const budgetSettings = useMemo(
    () => ({
      studentName: user?.fullName || 'Student',
      pocketMoney: Number(user?.pocketMoney || 0),
      monthlyBudget: Number(user?.monthlyBudget || 0),
      alertsEnabled: user?.alertsEnabled !== false,
    }),
    [user]
  );

  const metrics = useMemo(
    () => calculateBudgetMetrics(expenses, budgetSettings.monthlyBudget),
    [expenses, budgetSettings.monthlyBudget]
  );

  // --- Auth Handlers ---
  const handleLogin = async (credentials) => {
    const res = await api.login(credentials);
    setUser(res.user);
    setOrders(res.orders || []);
    setExpenses(res.expenses || []);
    navigateTo('dashboard');
    showToast(`Welcome back, ${res.user.fullName}!`);
  };

  const handleSignup = async (payload) => {
    const res = await api.signup(payload);
    setUser(res.user);
    setOrders(res.orders || []);
    setExpenses(res.expenses || []);
    showToast(`Account created! Let's configure your monthly food budget.`);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // clear local state anyway
    }
    setUser(null);
    setOrders([]);
    setExpenses([]);
    setCart({ restaurantId: null, restaurantName: '', items: [] });
    setCartOpen(false);
    navigateTo('landing');
    showToast('Logged out successfully.');
  };

  const handleCompleteInitialSetup = async (payload) => {
    const res = await api.updateWallet(payload);
    setUser(res.user);
    navigateTo('dashboard');
    showToast(`Food wallet set to ${formatINR(res.user.monthlyBudget)}!`);
  };

  const handleSaveBudget = async ({ pocketMoney, monthlyBudget }) => {
    const res = await api.updateWallet({ pocketMoney, monthlyBudget });
    setUser(res.user);
    showToast(`Food budget updated to ${formatINR(res.user.monthlyBudget)}`);
  };

  const handleUpdateSettings = async (patch) => {
    const res = await api.updateWallet(patch);
    setUser(res.user);
    showToast('Preferences saved.');
  };

  // --- Cart & Order Handlers ---
  const addItemToCartDirect = (item, restaurant, replaceExisting = false) => {
    const restId = restaurant?.id || item.restaurant_id;
    const restName = restaurant?.name || item.restaurant_name || 'Partner Kitchen';

    setCart((prev) => {
      if (replaceExisting || !prev.restaurantId || prev.restaurantId === restId) {
        const existing = prev.restaurantId === restId && !replaceExisting
          ? prev.items.find((i) => i.id === item.id)
          : null;

        const baseItems = prev.restaurantId === restId && !replaceExisting ? prev.items : [];
        const nextItems = existing
          ? baseItems.map((i) =>
              i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
            )
          : [
              ...baseItems,
              {
                id: item.id,
                name: item.name,
                price: Number(item.price),
                category: item.category || 'Lunch',
                is_veg: item.is_veg ?? 1,
                quantity: 1,
              },
            ];

        return {
          restaurantId: restId,
          restaurantName: restName,
          items: nextItems,
        };
      }
      return prev;
    });
    showToast(`Added "${item.name}" to cart`);
  };

  const handleAddToCart = (item, restaurant) => {
    const restId = restaurant?.id || item.restaurant_id;
    if (cart.items.length > 0 && cart.restaurantId && cart.restaurantId !== restId) {
      setPendingSwitchItem({ item, restaurant });
      return;
    }
    addItemToCartDirect(item, restaurant, false);
  };

  const handleUpdateCartQty = (itemId, nextQty) => {
    setCart((prev) => {
      const nextItems =
        nextQty <= 0
          ? prev.items.filter((i) => i.id !== itemId)
          : prev.items.map((i) => (i.id === itemId ? { ...i, quantity: nextQty } : i));
      if (nextItems.length === 0) {
        return { restaurantId: null, restaurantName: '', items: [] };
      }
      return { ...prev, items: nextItems };
    });
  };

  const handleClearCart = () => {
    setCart({ restaurantId: null, restaurantName: '', items: [] });
  };

  const handleConfirmOrder = async (orderPayload) => {
    const res = await api.placeOrder(orderPayload);
    setUser(res.user);
    setOrders(res.orders || []);
    setExpenses(res.expenses || []);
    setCart({ restaurantId: null, restaurantName: '', items: [] });
    if (!res.duplicate) {
      showToast(
        `Order ${res.order.order_code} confirmed! ${formatINR(res.order.total_amount)} deducted from wallet.`
      );
    }
    return res;
  };

  const handleAdvanceOrderStatus = async (orderId) => {
    const res = await api.advanceOrderStatus(orderId);
    setOrders(res.orders || []);
    showToast('Demo order status updated');
  };

  const handleReorder = (order) => {
    const items = (order.items || []).map((i) => ({
      id: i.itemId,
      name: i.name,
      price: Number(i.price),
      category: i.category || order.meal_category || 'Lunch',
      is_veg: i.is_veg ?? 1,
      quantity: Number(i.quantity || 1),
    }));
    setCart({
      restaurantId: order.restaurant_id,
      restaurantName: order.restaurant_name,
      items,
    });
    setCartOpen(true);
    showToast(`Loaded items from ${order.order_code} into cart`);
  };

  // --- Secondary Manual Expense Handlers ---
  const handleAddManualExpense = async (payload) => {
    const res = await api.addManualExpense(payload);
    setExpenses(res.expenses || []);
    showToast(`Recorded "${payload.name}" (${formatINR(payload.amount)})`);
  };

  const handleSaveEditExpense = async (updatedInput) => {
    const res = await api.updateExpense(updatedInput.id, updatedInput);
    setExpenses(res.expenses || []);
    setEditingExpense(null);
    showToast(`Updated "${updatedInput.name}"`);
  };

  const handleDeleteExpense = async (expenseId) => {
    try {
      const target = expenses.find((e) => e.id === expenseId);
      const res = await api.deleteExpense(expenseId);
      setExpenses(res.expenses || []);
      if (target) showToast(`Deleted "${target.name}"`);
    } catch (err) {
      showToast(err.message || 'Unable to delete entry.');
    }
  };

  // --- Loading Splash ---
  if (authChecking) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          backgroundColor: 'var(--bg-main)',
        }}
      >
        <BrandLogo size={48} iconSize={24} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-secondary)' }}>
          <span className="spinner" />
          <span>Loading BiteBalance...</span>
        </div>
      </div>
    );
  }

  // --- Unauthenticated Public Views (Landing / Login / Signup) ---
  if (!user) {
    if (publicView === 'login') {
      return (
        <>
          <LoginPage
            onLogin={handleLogin}
            onSwitchMode={(mode) => navigateTo(mode)}
            onBackToLanding={() => navigateTo('landing')}
          />
          {toastMessage && (
            <div className="toast-banner" role="status" aria-live="polite">
              <CheckCircle2 size={16} color="#FDBA74" />
              <span>{toastMessage}</span>
            </div>
          )}
        </>
      );
    }

    if (publicView === 'signup') {
      return (
        <>
          <SignupPage
            onSignup={handleSignup}
            onSwitchMode={(mode) => navigateTo(mode)}
            onBackToLanding={() => navigateTo('landing')}
          />
          {toastMessage && (
            <div className="toast-banner" role="status" aria-live="polite">
              <CheckCircle2 size={16} color="#FDBA74" />
              <span>{toastMessage}</span>
            </div>
          )}
        </>
      );
    }

    return (
      <>
        <LandingPage onNavigateAuth={(mode) => navigateTo(mode)} />
        {toastMessage && (
          <div className="toast-banner" role="status" aria-live="polite">
            <CheckCircle2 size={16} color="#FDBA74" />
            <span>{toastMessage}</span>
          </div>
        )}
      </>
    );
  }

  // --- New User Onboarding: Initial Food Wallet Setup ---
  if (!user.budgetConfigured) {
    return (
      <InitialBudgetSetup
        user={user}
        onCompleteSetup={handleCompleteInitialSetup}
        onLogout={handleLogout}
      />
    );
  }

  const cartCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);
  const cartTotal = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={navigateTo}
        remainingBalance={metrics.remainingBalance}
        monthlyBudget={metrics.monthlyBudget}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogout={handleLogout}
      />

      <div className="main-area">
        {/* Mobile Top Bar */}
        <div className="mobile-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BrandLogo size={34} iconSize={17} />
            <div>
              <div className="brand-name" style={{ fontSize: 16 }}>
                BiteBalance
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                {PAGE_TITLES[activePage]}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setCartOpen(true)}
              aria-label="Open cart"
            >
              <ShoppingBag size={15} />
              {cartCount > 0 ? cartCount : ''}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={19} />
            </button>
          </div>
        </div>

        <main className="content-container">
          <Header
            studentName={budgetSettings.studentName}
            cartCount={cartCount}
            onOpenCart={() => setCartOpen(true)}
            onOpenSettings={() => navigateTo('settings')}
          />

          {activePage === 'dashboard' && (
            <Dashboard
              metrics={metrics}
              budgetSettings={budgetSettings}
              orders={orders}
              onNavigate={navigateTo}
              onEditExpense={setEditingExpense}
              onDeleteExpense={handleDeleteExpense}
              onAddToCart={handleAddToCart}
            />
          )}

          {activePage === 'restaurants' && (
            <RestaurantDiscovery
              metrics={metrics}
              cart={cart}
              onAddToCart={handleAddToCart}
              onUpdateCartQty={handleUpdateCartQty}
              onOpenCart={() => setCartOpen(true)}
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'affordable' && (
            <AffordableMeals
              metrics={metrics}
              cart={cart}
              onAddToCart={handleAddToCart}
              onUpdateCartQty={handleUpdateCartQty}
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'ai-planner' && (
            <AIMealPlanner
              user={user}
              metrics={metrics}
              onAddToCart={handleAddToCart}
              onUpdatePreferences={handleUpdateSettings}
            />
          )}

          {activePage === 'orders' && (
            <OrderHistory
              orders={orders}
              onAdvanceOrderStatus={handleAdvanceOrderStatus}
              onReorder={handleReorder}
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'wallet' && (
            <FoodWallet
              budgetSettings={budgetSettings}
              metrics={metrics}
              onSaveBudget={handleSaveBudget}
              onAddManualExpense={handleAddManualExpense}
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'history' && (
            <SpendingHistory
              expenses={expenses}
              onEditExpense={setEditingExpense}
              onDeleteExpense={handleDeleteExpense}
            />
          )}

          {activePage === 'insights' && (
            <BudgetInsights metrics={metrics} onNavigate={navigateTo} />
          )}

          {activePage === 'settings' && (
            <Settings
              user={user}
              budgetSettings={budgetSettings}
              expenses={expenses}
              orders={orders}
              onUpdateSettings={handleUpdateSettings}
              onSaveBudget={handleSaveBudget}
              onLogout={handleLogout}
            />
          )}
        </main>
      </div>

      {/* Floating Cart Button */}
      {cartCount > 0 && !cartOpen && (
        <button
          type="button"
          className="cart-fab"
          onClick={() => setCartOpen(true)}
          aria-label="Review cart and checkout"
        >
          <ShoppingBag size={18} />
          <span>
            {cartCount} item{cartCount === 1 ? '' : 's'} · {formatINR(cartTotal)}
          </span>
          <span style={{ opacity: 0.9 }}>· Checkout</span>
        </button>
      )}

      {/* Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        remainingBalance={metrics.remainingBalance}
        onUpdateQty={handleUpdateCartQty}
        onClearCart={handleClearCart}
        onConfirmOrder={handleConfirmOrder}
        onNavigate={navigateTo}
      />

      {/* Replace Cart Confirmation Modal (when switching restaurants) */}
      {pendingSwitchItem && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Replace items in cart"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPendingSwitchItem(null);
          }}
        >
          <div className="modal-card" style={{ maxWidth: 440 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div className="summary-icon warning">
                <AlertTriangle size={18} />
              </div>
              <h2 className="card-title">Replace items in your cart?</h2>
            </div>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              Your cart currently has items from <strong>{cart.restaurantName}</strong>. Would you
              like to clear your cart and add <strong>{pendingSwitchItem.item.name}</strong> from{' '}
              <strong>
                {pendingSwitchItem.restaurant?.name || pendingSwitchItem.item.restaurant_name}
              </strong>{' '}
              instead?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setPendingSwitchItem(null)}
              >
                Keep Current Cart
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  addItemToCartDirect(
                    pendingSwitchItem.item,
                    pendingSwitchItem.restaurant,
                    true
                  );
                  setPendingSwitchItem(null);
                }}
              >
                Replace & Add Item
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Expense Modal */}
      {editingExpense && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-expense-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingExpense(null);
          }}
        >
          <div className="modal-card">
            <div className="card-header" style={{ marginBottom: 14 }}>
              <div>
                <h2 id="edit-expense-title" className="card-title">
                  Edit Transaction Details
                </h2>
                <p className="card-subtitle">
                  {editingExpense.source === 'order'
                    ? 'Order amount is locked to preserve wallet accuracy; you can update category or notes.'
                    : 'Update the offline expense details below and save.'}
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setEditingExpense(null)}
                aria-label="Close edit dialog"
              >
                <X size={17} />
              </button>
            </div>

            <ExpenseForm
              initialExpense={editingExpense}
              onSubmit={handleSaveEditExpense}
              onCancel={() => setEditingExpense(null)}
              submitLabel="Save Changes"
            />
          </div>
        </div>
      )}

      {/* Subtle Toast Banner */}
      {toastMessage && (
        <div className="toast-banner" role="status" aria-live="polite">
          <CheckCircle2 size={16} color="#FDBA74" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
