import React, { useState, useMemo } from 'react';
import {
  Receipt,
  Clock,
  CheckCircle2,
  ChefHat,
  Search,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import { formatINR, formatDateShort } from '../utils/budgetUtils';

const STATUS_FILTERS = ['All', 'Confirmed', 'Preparing', 'Delivered'];

export default function OrderHistory({
  orders,
  onAdvanceOrderStatus,
  onReorder,
  onNavigate,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [advancingId, setAdvancingId] = useState(null);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (orders || []).filter((ord) => {
      if (statusFilter !== 'All' && ord.status !== statusFilter) return false;
      if (!q) return true;
      const inItems = (ord.items || []).some((i) => i.name.toLowerCase().includes(q));
      return (
        ord.order_code.toLowerCase().includes(q) ||
        ord.restaurant_name.toLowerCase().includes(q) ||
        inItems
      );
    });
  }, [orders, statusFilter, search]);

  const handleAdvance = async (id) => {
    setAdvancingId(id);
    try {
      await onAdvanceOrderStatus(id);
    } finally {
      setAdvancingId(null);
    }
  };

  const renderStatusIcon = (status) => {
    if (status === 'Delivered') return <CheckCircle2 size={13} />;
    if (status === 'Preparing') return <ChefHat size={13} />;
    return <Clock size={13} />;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <section className="card">
        <div className="filter-bar">
          <div>
            <h2 className="card-title">Your Order History</h2>
            <p className="card-subtitle">
              All restaurant orders placed with your BiteBalance Food Wallet (Demo Partner Mode).
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onNavigate('restaurants')}
          >
            <ShoppingBag size={14} />
            New Food Order
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)',
              }}
            />
            <input
              type="text"
              className="input"
              style={{ paddingLeft: 38 }}
              placeholder="Search by Order ID (e.g. BB-1042), restaurant, or dish..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="chip-group">
            {STATUS_FILTERS.map((st) => (
              <button
                key={st}
                type="button"
                className={`chip ${statusFilter === st ? 'active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </section>

      {filteredOrders.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">
            <Receipt size={20} />
          </div>
          <div className="empty-state-title">No orders found</div>
          <p className="empty-state-text">
            {orders.length === 0
              ? 'Place your first meal order from Restaurants or Under ₹100 Meals to see it tracked here.'
              : 'No orders match your current search or status filter.'}
          </p>
          {orders.length === 0 && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ marginTop: 14 }}
              onClick={() => onNavigate('restaurants')}
            >
              Browse Restaurants
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filteredOrders.map((order) => {
            const timeStr = new Date(order.created_at).toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
            });
            const statusClass = order.status.toLowerCase();

            return (
              <article key={order.id} className="card" style={{ padding: 20 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 12,
                    flexWrap: 'wrap',
                    paddingBottom: 14,
                    borderBottom: '1px solid var(--border-light)',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <span
                        className="font-display"
                        style={{ fontWeight: 800, fontSize: 15, color: 'var(--accent-deep)' }}
                      >
                        {order.order_code}
                      </span>
                      <span className={`status-pill ${statusClass}`}>
                        {renderStatusIcon(order.status)}
                        {order.status}
                      </span>
                      <span className="category-badge">{order.meal_category}</span>
                    </div>
                    <h3 className="card-title" style={{ fontSize: 17, marginTop: 6 }}>
                      {order.restaurant_name}
                    </h3>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                      {formatDateShort(order.order_date)} · {timeStr}
                      {order.delivery_note ? ` · ${order.delivery_note}` : ''}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Wallet Deducted</div>
                    <div className="font-display" style={{ fontSize: 22, fontWeight: 800 }}>
                      {formatINR(order.total_amount)}
                    </div>
                  </div>
                </div>

                {/* Ordered items */}
                <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {(order.items || []).map((item, idx) => (
                    <div
                      key={`${order.id}-${idx}`}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 13.5,
                        gap: 10,
                      }}
                    >
                      <span>
                        <strong>{item.quantity}×</strong> {item.name}
                      </span>
                      <span style={{ fontWeight: 600 }}>
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    paddingTop: 12,
                    borderTop: '1px solid var(--border-light)',
                    flexWrap: 'wrap',
                  }}
                >
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    Simulated Demo Partner Order · Automatically synced with Spending History
                  </span>

                  <div style={{ display: 'flex', gap: 8 }}>
                    {order.status !== 'Delivered' && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        disabled={advancingId === order.id}
                        onClick={() => handleAdvance(order.id)}
                      >
                        <RefreshCw size={13} />
                        {order.status === 'Confirmed'
                          ? 'Mark Preparing'
                          : 'Mark Delivered'}
                      </button>
                    )}

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onReorder(order)}
                    >
                      Reorder to Cart
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
