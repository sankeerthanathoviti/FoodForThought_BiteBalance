import React, { useState, useEffect } from 'react';
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Wallet,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { formatINR } from '../utils/budgetUtils';

const MEAL_CATEGORIES = ['Breakfast', 'Lunch', 'Snacks', 'Dinner'];

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  remainingBalance,
  onUpdateQty,
  onClearCart,
  onConfirmOrder,
  onNavigate,
}) {
  const [mealCategory, setMealCategory] = useState('Lunch');
  const [deliveryNote, setDeliveryNote] = useState('Hostel Gate / Reception');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [idempotencyKey, setIdempotencyKey] = useState('');

  useEffect(() => {
    if (cart.items.length > 0) {
      const firstCat = cart.items[0].category;
      if (MEAL_CATEGORIES.includes(firstCat)) {
        setMealCategory(firstCat);
      }
      setIdempotencyKey(`chk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
      setConfirmedOrder(null);
      setError('');
    }
  }, [cart.restaurantId, cart.items.length]);

  if (!isOpen) return null;

  const cartTotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const hasSufficientBalance = remainingBalance >= cartTotal;
  const shortfall = Math.max(0, cartTotal - Math.max(0, remainingBalance));
  const balanceAfterOrder = remainingBalance - cartTotal;

  const handleCheckout = async () => {
    if (submitting || cart.items.length === 0 || !hasSufficientBalance) return;
    setError('');
    setSubmitting(true);
    try {
      const key =
        idempotencyKey || `chk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      const res = await onConfirmOrder({
        restaurantId: cart.restaurantId,
        items: cart.items.map((i) => ({ itemId: i.id, quantity: i.quantity })),
        mealCategory,
        deliveryNote,
        idempotencyKey: key,
      });
      setConfirmedOrder(res.order);
    } catch (err) {
      setError(err.message || 'Could not confirm order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="drawer-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Food order cart and checkout"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer-panel">
        <div
          style={{
            padding: '18px 20px',
            borderBottom: '1px solid var(--border-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="summary-icon" style={{ width: 34, height: 34 }}>
              <ShoppingBag size={17} />
            </div>
            <div>
              <h2 className="card-title" style={{ fontSize: 16.5 }}>
                {confirmedOrder ? 'Order Confirmed' : 'Your Meal Cart'}
              </h2>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {confirmedOrder
                  ? `${confirmedOrder.order_code} · ${confirmedOrder.restaurant_name}`
                  : cart.restaurantName || 'Add dishes to get started'}
              </div>
            </div>
          </div>

          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close cart">
            <X size={17} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {confirmedOrder ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div
                className="alert-card info"
                style={{ marginBottom: 0, flexDirection: 'column', gap: 10 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <CheckCircle2 size={22} color="var(--accent-deep)" />
                  <div>
                    <div className="alert-title" style={{ fontSize: 15 }}>
                      Order {confirmedOrder.order_code} Placed!
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      {formatINR(confirmedOrder.total_amount)} automatically deducted from your food wallet.
                    </div>
                  </div>
                </div>
              </div>

              <div
                style={{
                  padding: 16,
                  borderRadius: 14,
                  backgroundColor: 'var(--bg-main)',
                  border: '1px solid var(--border-light)',
                  display: 'grid',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Restaurant</span>
                  <strong>{confirmedOrder.restaurant_name}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Order Status</span>
                  <span className="status-pill confirmed">{confirmedOrder.status}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Updated Wallet Left</span>
                  <strong style={{ color: 'var(--accent-deep)' }}>{formatINR(remainingBalance)}</strong>
                </div>
              </div>

              <div
                style={{
                  fontSize: 12,
                  color: 'var(--text-secondary)',
                  backgroundColor: 'var(--bg-subtle)',
                  padding: '10px 12px',
                  borderRadius: 10,
                }}
              >
                Demo Swiggy-Compatible Partner Order — Dashboard, Spending History, and Budget Insights have
                been updated automatically.
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setConfirmedOrder(null);
                    onClose();
                    onNavigate('orders');
                  }}
                >
                  View Order History
                  <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setConfirmedOrder(null);
                    onClose();
                  }}
                >
                  Continue Browsing Meals
                </button>
              </div>
            </div>
          ) : cart.items.length === 0 ? (
            <div className="empty-state" style={{ marginTop: 24 }}>
              <div className="empty-state-icon">
                <ShoppingBag size={20} />
              </div>
              <div className="empty-state-title">Your cart is empty</div>
              <p className="empty-state-text">
                Explore campus restaurants or under-₹100 meals to add dishes to your order.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ marginTop: 14 }}
                onClick={() => {
                  onClose();
                  onNavigate('restaurants');
                }}
              >
                Browse Restaurants
              </button>
            </div>
          ) : (
            <>
              {/* Demo Partner Notice */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '9px 12px',
                  borderRadius: 10,
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid var(--border-light)',
                  fontSize: 12,
                  color: 'var(--accent-deep)',
                  fontWeight: 600,
                }}
              >
                <ShieldCheck size={15} />
                <span>Demo Swiggy-Compatible Partner Checkout (Simulated)</span>
              </div>

              {/* Cart Items */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {cart.items.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: '12px 14px',
                      borderRadius: 12,
                      border: '1px solid var(--border-light)',
                      backgroundColor: '#FFFFFF',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <span className={`veg-dot ${item.is_veg ? '' : 'nonveg'}`} />
                        <span style={{ fontWeight: 600, fontSize: 13.5 }}>{item.name}</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>
                        {formatINR(item.price)} each · {item.category}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          border: '1px solid var(--border-medium)',
                          borderRadius: 8,
                          overflow: 'hidden',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                          aria-label={`Decrease ${item.name} quantity`}
                          style={{
                            width: 28,
                            height: 28,
                            border: 'none',
                            background: 'var(--bg-main)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ padding: '0 9px', fontWeight: 700, fontSize: 13 }}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                          aria-label={`Increase ${item.name} quantity`}
                          style={{
                            width: 28,
                            height: 28,
                            border: 'none',
                            background: 'var(--bg-main)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <div className="font-display" style={{ fontWeight: 700, minWidth: 50, textAlign: 'right' }}>
                        {formatINR(item.price * item.quantity)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-danger-ghost btn-sm" onClick={onClearCart}>
                  <Trash2 size={13} />
                  Clear Cart
                </button>
              </div>

              {/* Meal Category & Delivery Note */}
              <div className="form-field">
                <span className="form-label">Record Expense Under Category</span>
                <div className="chip-group">
                  {MEAL_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`chip ${mealCategory === cat ? 'active' : ''}`}
                      onClick={() => setMealCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="checkout-delivery-note">
                  Campus Drop Note
                </label>
                <input
                  id="checkout-delivery-note"
                  type="text"
                  className="input"
                  value={deliveryNote}
                  onChange={(e) => setDeliveryNote(e.target.value)}
                  placeholder="e.g., Hostel Block B Gate"
                />
              </div>

              {/* Wallet Validation Card */}
              <div
                style={{
                  padding: 15,
                  borderRadius: 14,
                  backgroundColor: hasSufficientBalance ? 'var(--bg-main)' : 'var(--status-danger-bg)',
                  border: `1px solid ${
                    hasSufficientBalance ? 'var(--border-light)' : 'var(--status-danger-border)'
                  }`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 13.5 }}>
                  <Wallet size={16} color={hasSufficientBalance ? 'var(--accent-deep)' : '#DC2626'} />
                  <span>Food Wallet Check</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Available Food Wallet Balance</span>
                  <strong>{formatINR(remainingBalance)}</strong>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    Order Total ({totalCount} item{totalCount === 1 ? '' : 's'})
                  </span>
                  <strong>{formatINR(cartTotal)}</strong>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 14,
                    paddingTop: 8,
                    borderTop: '1px solid var(--border-light)',
                  }}
                >
                  <span style={{ fontWeight: 600 }}>Balance After Order</span>
                  <strong
                    className="font-display"
                    style={{ color: hasSufficientBalance ? 'var(--accent-deep)' : '#DC2626' }}
                  >
                    {formatINR(balanceAfterOrder)}
                  </strong>
                </div>
              </div>

              {!hasSufficientBalance && (
                <div className="alert-card danger" style={{ marginBottom: 0, padding: '12px 14px' }}>
                  <AlertTriangle size={18} color="#DC2626" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div style={{ fontSize: 13, color: '#991B1B' }}>
                    <strong>Insufficient food wallet balance (short by {formatINR(shortfall)}).</strong>
                    <div style={{ marginTop: 4 }}>
                      Remove an item, pick an under-₹100 meal, or update your monthly budget in My Food Wallet.
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          onClose();
                          onNavigate('affordable');
                        }}
                      >
                        Meals Under ₹100
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          onClose();
                          onNavigate('wallet');
                        }}
                      >
                        Adjust Budget
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="alert-card danger" style={{ marginBottom: 0, padding: '10px 12px' }}>
                  <span style={{ fontSize: 13, color: '#991B1B' }}>{error}</span>
                </div>
              )}
            </>
          )}
        </div>

        {!confirmedOrder && cart.items.length > 0 && (
          <div
            style={{
              padding: '16px 20px',
              borderTop: '1px solid var(--border-light)',
              backgroundColor: '#FFFFFF',
            }}
          >
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', padding: '13px 18px', fontSize: 15 }}
              disabled={!hasSufficientBalance || submitting}
              onClick={handleCheckout}
            >
              {submitting ? <span className="spinner" style={{ borderTopColor: '#fff' }} /> : null}
              {submitting
                ? 'Confirming Order...'
                : hasSufficientBalance
                ? `Confirm Order & Pay ${formatINR(cartTotal)} from Wallet`
                : 'Insufficient Food Wallet Balance'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
