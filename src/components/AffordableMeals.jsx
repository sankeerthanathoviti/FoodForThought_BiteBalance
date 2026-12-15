import React, { useState, useEffect } from 'react';
import {
  Search,
  IndianRupee,
  Star,
  Plus,
  Minus,
  Sparkles,
  Tag,
  Wallet,
} from 'lucide-react';
import { api } from '../services/api';
import { formatINR } from '../utils/budgetUtils';

const PRICE_TIERS = [
  { id: '60', label: 'Under ₹60', value: 60 },
  { id: '80', label: 'Under ₹80', value: 80 },
  { id: '100', label: 'Under ₹100', value: 100 },
  { id: '140', label: 'Under ₹140', value: 140 },
];

const CATEGORIES = ['All', 'Breakfast', 'Lunch', 'Snacks', 'Dinner'];

const CUISINES = [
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

export default function AffordableMeals({
  metrics,
  cart,
  onAddToCart,
  onUpdateCartQty,
  onNavigate,
}) {
  const [maxPrice, setMaxPrice] = useState(100);
  const [category, setCategory] = useState('All');
  const [cuisine, setCuisine] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [search, setSearch] = useState('');

  const [meals, setMeals] = useState([]);
  const [combos, setCombos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.getAffordableMeals({
          maxPrice,
          category,
          cuisine,
          vegOnly,
          search,
        });
        if (active) {
          setMeals(res.meals || []);
          setCombos(res.combos || []);
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load affordable meals.');
      } finally {
        if (active) setLoading(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [maxPrice, category, cuisine, vegOnly, search]);

  const getCartQty = (id) => cart.items.find((i) => i.id === id)?.quantity || 0;

  const mealsWithinAllowance = meals.filter(
    (m) => metrics.remainingBalance >= m.price && m.price <= Math.max(85, metrics.dailyAllowance)
  ).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Budget-Aware Discovery Banner */}
      <section
        className="card"
        style={{
          background: 'linear-gradient(135deg, #FFF7EF 0%, #FFEBD6 100%)',
          borderColor: 'var(--status-success-border)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 700, color: 'var(--accent-deep)' }}>
              <IndianRupee size={14} />
              <span>AFFORDABLE STUDENT MEAL DISCOVERY</span>
            </div>
            <h2 className="font-display" style={{ fontSize: 22, fontWeight: 800, marginTop: 6 }}>
              Filling campus meals under ₹{maxPrice}
            </h2>
            <p style={{ fontSize: 13.8, color: '#5E3418', marginTop: 4 }}>
              You have <strong>{formatINR(metrics.remainingBalance)}</strong> remaining ({formatINR(metrics.dailyAllowance)}/day
              recommended for {metrics.daysRemaining} day{metrics.daysRemaining === 1 ? '' : 's'}).{' '}
              <strong>{mealsWithinAllowance}</strong> meals below fit right into your daily runway.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigate('ai-planner')}
            >
              <Sparkles size={14} />
              Ask AI Meal Advisor
            </button>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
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
              placeholder="Search dishes under ₹100 (e.g., thali, poha, momos, dosa)..."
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

        <div>
          <div className="form-label" style={{ marginBottom: 6 }}>
            Price Ceiling
          </div>
          <div className="chip-group">
            {PRICE_TIERS.map((tier) => (
              <button
                key={tier.id}
                type="button"
                className={`chip ${maxPrice === tier.value ? 'active' : ''}`}
                onClick={() => setMaxPrice(tier.value)}
              >
                {tier.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="form-label" style={{ marginBottom: 6 }}>
            Meal Time
          </div>
          <div className="chip-group">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="form-label" style={{ marginBottom: 6 }}>
            Cuisine
          </div>
          <div className="chip-group">
            {CUISINES.map((c) => (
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

      {/* Curated Affordable Meal Combos */}
      {combos.length > 0 && (
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Tag size={17} color="var(--accent-primary)" />
                Best-Value Student Meal Combos
              </h3>
              <p className="card-subtitle">
                Complete combos (main + drink or side) curated for maximum satiety per rupee
              </p>
            </div>
          </div>

          <div className="meal-grid">
            {combos.slice(0, 6).map((combo) => {
              const qty = getCartQty(combo.id);
              return (
                <div
                  key={combo.id}
                  style={{
                    padding: 16,
                    borderRadius: 14,
                    backgroundColor: 'var(--bg-main)',
                    border: '1px solid var(--border-light)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <span className={`veg-dot ${combo.is_veg ? '' : 'nonveg'}`} />
                        <span className="category-badge">{combo.category}</span>
                      </span>
                      <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--accent-deep)' }}>
                        {combo.calories_label}
                      </span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 15, marginTop: 8 }}>{combo.name}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                      {combo.restaurant_name} · ★ {combo.restaurant_rating}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="font-display" style={{ fontSize: 18, fontWeight: 800, color: 'var(--accent-deep)' }}>
                      {formatINR(combo.price)}
                    </span>

                    {qty > 0 ? (
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          border: '1px solid var(--accent-primary)',
                          borderRadius: 9,
                          backgroundColor: '#FFFFFF',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => onUpdateCartQty(combo.id, qty - 1)}
                          style={{ border: 'none', background: 'none', padding: '6px 9px', color: 'var(--accent-deep)' }}
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ fontWeight: 800, padding: '0 4px', fontSize: 13 }}>{qty}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateCartQty(combo.id, qty + 1)}
                          style={{ border: 'none', background: 'none', padding: '6px 9px', color: 'var(--accent-deep)' }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          onAddToCart(combo, {
                            id: combo.restaurant_id,
                            name: combo.restaurant_name,
                          })
                        }
                      >
                        <Plus size={14} />
                        Add Combo
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Main Affordable Meals Grid */}
      {error && (
        <div className="alert-card danger" style={{ marginBottom: 0 }}>
          <span>{error}</span>
        </div>
      )}

      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              Meals Under ₹{maxPrice} ({meals.length} found)
            </h3>
            <p className="card-subtitle">
              Sorted by lowest price first · Click Add to order directly with your Food Wallet
            </p>
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 12 }}>
            <span className="spinner" />
            <span>Loading affordable meals...</span>
          </div>
        ) : meals.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-title">No meals found under ₹{maxPrice} for this filter</div>
            <p className="empty-state-text">
              Try raising the price ceiling to ₹140 or resetting the cuisine/category filter.
            </p>
          </div>
        ) : (
          <div className="meal-grid">
            {meals.map((meal) => {
              const qty = getCartQty(meal.id);
              const fitsDaily = metrics.dailyAllowance > 0 && meal.price <= metrics.dailyAllowance;
              const fitsWallet = metrics.remainingBalance >= meal.price;

              return (
                <article
                  key={meal.id}
                  style={{
                    padding: 16,
                    borderRadius: 14,
                    border: '1px solid var(--border-light)',
                    backgroundColor: '#FFFFFF',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <span className={`veg-dot ${meal.is_veg ? '' : 'nonveg'}`} />
                        <span className="category-badge">{meal.category}</span>
                      </div>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12, fontWeight: 700, color: 'var(--accent-deep)' }}>
                        <Star size={12} fill="currentColor" /> {meal.restaurant_rating}
                      </span>
                    </div>

                    <h4 className="card-title" style={{ fontSize: 15.5, marginTop: 9 }}>
                      {meal.name}
                    </h4>
                    <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--accent-deep)', marginTop: 2 }}>
                      {meal.restaurant_name} · {meal.cuisine}
                    </div>
                    <p style={{ fontSize: 12.8, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.45 }}>
                      {meal.description}
                    </p>
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
                      {fitsDaily && (
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: 999,
                            backgroundColor: 'var(--status-green-bg)',
                            color: 'var(--status-green)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <Wallet size={11} /> Fits daily limit
                        </span>
                      )}
                      {!fitsWallet && (
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: 999,
                            backgroundColor: 'var(--status-danger-bg)',
                            color: '#DC2626',
                          }}
                        >
                          Exceeds remaining wallet
                        </span>
                      )}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingTop: 10,
                        borderTop: '1px solid var(--border-light)',
                      }}
                    >
                      <div>
                        <span className="font-display" style={{ fontSize: 19, fontWeight: 800 }}>
                          {formatINR(meal.price)}
                        </span>
                        <span style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginLeft: 6 }}>
                          {meal.prep_time}
                        </span>
                      </div>

                      {qty > 0 ? (
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            border: '1px solid var(--accent-primary)',
                            borderRadius: 9,
                            backgroundColor: 'var(--accent-secondary)',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => onUpdateCartQty(meal.id, qty - 1)}
                            style={{ border: 'none', background: 'none', padding: '6px 9px', color: 'var(--accent-deep)' }}
                          >
                            <Minus size={13} />
                          </button>
                          <span style={{ fontWeight: 800, padding: '0 4px', fontSize: 13 }}>{qty}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateCartQty(meal.id, qty + 1)}
                            style={{ border: 'none', background: 'none', padding: '6px 9px', color: 'var(--accent-deep)' }}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            onAddToCart(meal, {
                              id: meal.restaurant_id,
                              name: meal.restaurant_name,
                            })
                          }
                        >
                          <Plus size={14} />
                          Add to Cart
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
