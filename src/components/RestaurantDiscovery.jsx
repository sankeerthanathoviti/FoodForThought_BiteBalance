import React, { useState, useEffect } from 'react';
import {
  Search,
  Star,
  Clock,
  MapPin,
  ArrowLeft,
  Plus,
  Minus,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../services/api';
import { FoodBanner } from './FoodVisual';
import { formatINR } from '../utils/budgetUtils';

const CUISINE_FILTERS = [
  'All',
  'South Indian',
  'North Indian',
  'Homestyle Tiffin',
  'Rolls & Fast Food',
  'Chinese & Asian',
  'Breakfast & Cafe',
  'Biryani & Bowls',
  'Healthy & Bowls',
];

const PRICE_FILTERS = [
  { id: 'all', label: 'All Prices', maxPrice: null },
  { id: 'under100', label: 'Under ₹100', maxPrice: 100 },
  { id: 'under140', label: 'Under ₹140', maxPrice: 140 },
  { id: 'daily', label: 'Fits Daily Allowance', maxPrice: 'daily' },
];

export default function RestaurantDiscovery({
  metrics,
  cart,
  onAddToCart,
  onUpdateCartQty,
  onOpenCart,
  onNavigate,
}) {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [cuisine, setCuisine] = useState('All');
  const [priceFilter, setPriceFilter] = useState('all');
  const [vegOnly, setVegOnly] = useState(false);

  const [selectedRest, setSelectedRest] = useState(null);
  const [menuLoading, setMenuLoading] = useState(false);
  const [menuCategory, setMenuCategory] = useState('All');

  const effectiveMaxPrice =
    priceFilter === 'daily'
      ? Math.max(60, Math.round(metrics.dailyAllowance || 150))
      : PRICE_FILTERS.find((p) => p.id === priceFilter)?.maxPrice || null;

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.listRestaurants({
          search,
          cuisine,
          maxPrice: effectiveMaxPrice,
          vegOnly,
        });
        if (active) setRestaurants(res.restaurants || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load restaurants.');
      } finally {
        if (active) setLoading(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, cuisine, effectiveMaxPrice, vegOnly]);

  const handleOpenRestaurant = async (restId) => {
    setMenuLoading(true);
    setMenuCategory('All');
    try {
      const res = await api.getRestaurant(restId);
      setSelectedRest(res.restaurant);
    } catch (err) {
      setError(err.message || 'Could not load restaurant menu.');
    } finally {
      setMenuLoading(false);
    }
  };

  const getCartQty = (itemId) => {
    const found = cart.items.find((i) => i.id === itemId);
    return found ? found.quantity : 0;
  };

  const cartCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);

  if (selectedRest) {
    const filteredMenu = (selectedRest.menu || []).filter((item) => {
      if (vegOnly && !item.is_veg) return false;
      if (menuCategory !== 'All' && item.category !== menuCategory) return false;
      if (effectiveMaxPrice && item.price > effectiveMaxPrice) return false;
      return true;
    });

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setSelectedRest(null)}
          >
            <ArrowLeft size={15} />
            All Restaurants
          </button>

          {cartCount > 0 && (
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenCart}>
              <ShoppingBag size={15} />
              View Cart ({cartCount})
            </button>
          )}
        </div>

        <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <FoodBanner
            theme={selectedRest.image_theme}
            height={148}
            topLeftBadge={
              <>
                <Star size={12} fill="currentColor" /> {selectedRest.rating}
              </>
            }
            topRightBadge={
              <>
                <Clock size={12} /> {selectedRest.delivery_time}
              </>
            }
          />
          <div style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
              <div>
                <h2 className="font-display" style={{ fontSize: 23, fontWeight: 800 }}>
                  {selectedRest.name}
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
                  {selectedRest.description}
                </p>
                <div style={{ display: 'flex', gap: 14, marginTop: 10, fontSize: 12.5, color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
                  <span>{selectedRest.cuisine}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={13} /> {selectedRest.location}
                  </span>
                  <span>Avg meal ~{formatINR(selectedRest.avg_meal_price)}</span>
                </div>
              </div>

              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: 12,
                  backgroundColor: 'var(--accent-secondary)',
                  color: 'var(--accent-deep)',
                  fontSize: 12.5,
                  fontWeight: 700,
                }}
              >
                Wallet Left: {formatINR(metrics.remainingBalance)} · Daily Limit: {formatINR(metrics.dailyAllowance)}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                marginTop: 18,
                paddingTop: 16,
                borderTop: '1px solid var(--border-light)',
                flexWrap: 'wrap',
              }}
            >
              <div className="chip-group">
                {['All', 'Breakfast', 'Lunch', 'Snacks', 'Dinner'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`chip ${menuCategory === cat ? 'active' : ''}`}
                    onClick={() => setMenuCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={vegOnly}
                  onChange={(e) => setVegOnly(e.target.checked)}
                  style={{ width: 16, height: 16, accentColor: '#15803D' }}
                />
                Pure Veg Only
              </label>
            </div>
          </div>
        </section>

        {menuLoading ? (
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="spinner" />
            <span>Loading menu items...</span>
          </div>
        ) : filteredMenu.length === 0 ? (
          <div className="card empty-state">
            <div className="empty-state-title">No dishes match your filter</div>
            <p className="empty-state-text">
              Try switching to All categories or clearing the Veg/price filter.
            </p>
          </div>
        ) : (
          <div className="meal-grid">
            {filteredMenu.map((item) => {
              const qty = getCartQty(item.id);
              const fitsBudget = metrics.remainingBalance >= item.price;

              return (
                <article key={item.id} className="restaurant-card" style={{ padding: 18, justifyContent: 'space-between', gap: 14 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                        <span className={`veg-dot ${item.is_veg ? '' : 'nonveg'}`} />
                        <span className="category-badge">{item.category}</span>
                      </div>
                      {item.price <= 100 && (
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: 999,
                            backgroundColor: 'var(--accent-secondary)',
                            color: 'var(--accent-deep)',
                          }}
                        >
                          Under ₹100
                        </span>
                      )}
                    </div>

                    <h3 className="card-title" style={{ fontSize: 15.5, marginTop: 10 }}>
                      {item.name}
                    </h3>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 5, lineHeight: 1.5 }}>
                      {item.description}
                    </p>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: 12,
                      borderTop: '1px solid var(--border-light)',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div className="font-display" style={{ fontSize: 18, fontWeight: 800 }}>
                        {formatINR(item.price)}
                      </div>
                      <div style={{ fontSize: 11.5, color: fitsBudget ? 'var(--text-secondary)' : '#DC2626' }}>
                        {item.prep_time} · {item.calories_label}
                      </div>
                    </div>

                    {qty > 0 ? (
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          border: '1px solid var(--accent-primary)',
                          borderRadius: 10,
                          backgroundColor: 'var(--accent-secondary)',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => onUpdateCartQty(item.id, qty - 1)}
                          style={{ border: 'none', background: 'none', padding: '7px 10px', color: 'var(--accent-deep)' }}
                          aria-label={`Remove one ${item.name}`}
                        >
                          <Minus size={14} />
                        </button>
                        <span style={{ fontWeight: 800, color: 'var(--accent-deep)', padding: '0 4px' }}>
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateCartQty(item.id, qty + 1)}
                          style={{ border: 'none', background: 'none', padding: '7px 10px', color: 'var(--accent-deep)' }}
                          aria-label={`Add one more ${item.name}`}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => onAddToCart(item, selectedRest)}
                      >
                        <Plus size={14} />
                        Add
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Swiggy Integration Mode Banner */}
      <div
        className="alert-card info"
        style={{ marginBottom: 0, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="alert-icon">
            <ShieldCheck size={18} />
          </div>
          <div>
            <div className="alert-title">Demo Swiggy-Compatible Partner Ordering (Simulated)</div>
            <div className="alert-message">
              Browse campus kitchens & order seamlessly. Confirmed orders deduct from your Food Wallet automatically.
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('affordable')}
          >
            Under ₹100 Meals
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onNavigate('ai-planner')}
          >
            <Sparkles size={14} />
            AI Meal Picks
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: '1 1 280px' }}>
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
              placeholder="Search restaurants, dishes (e.g., dosa, thali, biryani, poha)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '9px 14px',
              borderRadius: 10,
              border: '1px solid var(--border-medium)',
              backgroundColor: vegOnly ? 'var(--status-green-bg)' : '#fff',
              cursor: 'pointer',
              fontSize: 13.5,
              fontWeight: 600,
            }}
          >
            <input
              type="checkbox"
              checked={vegOnly}
              onChange={(e) => setVegOnly(e.target.checked)}
              style={{ width: 16, height: 16, accentColor: '#15803D' }}
            />
            Veg Only
          </label>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="chip-group" role="group" aria-label="Price filters">
            {PRICE_FILTERS.map((pf) => (
              <button
                key={pf.id}
                type="button"
                className={`chip ${priceFilter === pf.id ? 'active' : ''}`}
                onClick={() => setPriceFilter(pf.id)}
              >
                {pf.label}
                {pf.id === 'daily' && metrics.dailyAllowance > 0
                  ? ` (≤${formatINR(metrics.dailyAllowance)})`
                  : ''}
              </button>
            ))}
          </div>

          <div className="chip-group" role="group" aria-label="Cuisine filters">
            {CUISINE_FILTERS.map((c) => (
              <button
                key={c}
                type="button"
                className={`chip ${cuisine === c ? 'active' : ''}`}
                onClick={() => setCuisine(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      {error && (
        <div className="alert-card danger" style={{ marginBottom: 0 }}>
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="spinner" />
          <span>Finding budget-friendly restaurants...</span>
        </div>
      ) : restaurants.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-title">No matching restaurants found</div>
          <p className="empty-state-text">
            Try clearing your search term or switching back to All Cuisines and All Prices.
          </p>
        </div>
      ) : (
        <div className="restaurant-grid">
          {restaurants.map((rest) => (
            <article key={rest.id} className="restaurant-card">
              <FoodBanner
                theme={rest.image_theme}
                topLeftBadge={
                  <>
                    <Star size={12} fill="currentColor" /> {rest.rating}
                  </>
                }
                topRightBadge={
                  <>
                    <Clock size={12} /> {rest.delivery_time}
                  </>
                }
              />

              <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <h3 className="card-title" style={{ fontSize: 16.5 }}>
                      {rest.name}
                    </h3>
                    <span className="category-badge" style={{ flexShrink: 0 }}>
                      From {formatINR(rest.minPrice)}
                    </span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 3 }}>
                    {rest.cuisine} · {rest.location}
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.5 }}>
                    {rest.description}
                  </p>
                </div>

                {/* Preview budget dishes */}
                {rest.previewItems && rest.previewItems.length > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                      padding: 10,
                      borderRadius: 10,
                      backgroundColor: 'var(--bg-main)',
                      border: '1px solid var(--border-light)',
                    }}
                  >
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--accent-deep)' }}>
                      {rest.under100Count} meal{rest.under100Count === 1 ? '' : 's'} under ₹100
                    </div>
                    {rest.previewItems.slice(0, 2).map((dish) => (
                      <div
                        key={dish.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: 12.5,
                          gap: 8,
                        }}
                      >
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {dish.name}
                        </span>
                        <strong style={{ flexShrink: 0 }}>{formatINR(dish.price)}</strong>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ marginTop: 'auto', paddingTop: 4 }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                    onClick={() => handleOpenRestaurant(rest.id)}
                  >
                    Browse Menu ({rest.itemCount} items)
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
