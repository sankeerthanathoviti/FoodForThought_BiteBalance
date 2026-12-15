import React, { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  CalendarRange,
  Plus,
  RefreshCw,
  CheckCircle2,
  Wallet,
  Star,
  Cpu,
} from 'lucide-react';
import { api } from '../services/api';
import { formatINR } from '../utils/budgetUtils';

const CUISINE_OPTIONS = [
  'South Indian',
  'North Indian',
  'Homestyle Tiffin',
  'Rolls & Fast Food',
  'Chinese & Asian',
  'Breakfast & Cafe',
  'Biryani & Bowls',
  'Healthy & Bowls',
];

const MEAL_SLOTS = ['All', 'Breakfast', 'Lunch', 'Snacks', 'Dinner'];

export default function AIMealPlanner({
  user,
  metrics,
  onAddToCart,
  onUpdatePreferences,
}) {
  const [activeTab, setActiveTab] = useState('ai');

  // AI Recommendations state
  const [mealSlot, setMealSlot] = useState('All');
  const [dietPref, setDietPref] = useState(user?.foodPreference || 'All');
  const [selectedCuisines, setSelectedCuisines] = useState(user?.favoriteCuisines || []);
  const [maxPriceOverride, setMaxPriceOverride] = useState('');
  const [aiData, setAiData] = useState(null);
  const [aiLoading, setAiLoading] = useState(true);
  const [aiError, setAiError] = useState('');

  // Weekly Planner state
  const [planMode, setPlanMode] = useState('daily_limit');
  const [vegOnlyPlan, setVegOnlyPlan] = useState(user?.foodPreference === 'Veg');
  const [variation, setVariation] = useState(0);
  const [plannerData, setPlannerData] = useState(null);
  const [plannerLoading, setPlannerLoading] = useState(false);

  const loadAIRecommendations = useCallback(async () => {
    setAiLoading(true);
    setAiError('');
    try {
      const res = await api.getAIRecommendations({
        mealSlot,
        dietaryPreference: dietPref,
        preferredCuisines: selectedCuisines,
        maxPriceOverride: maxPriceOverride ? Number(maxPriceOverride) : null,
      });
      setAiData(res);
    } catch (err) {
      setAiError(err.message || 'Unable to generate AI recommendations.');
    } finally {
      setAiLoading(false);
    }
  }, [mealSlot, dietPref, selectedCuisines, maxPriceOverride]);

  const loadWeeklyPlanner = useCallback(async () => {
    setPlannerLoading(true);
    try {
      const res = await api.getWeeklyPlanner({
        planMode,
        vegOnly: vegOnlyPlan,
        variation,
      });
      setPlannerData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setPlannerLoading(false);
    }
  }, [planMode, vegOnlyPlan, variation]);

  useEffect(() => {
    loadAIRecommendations();
  }, [loadAIRecommendations]);

  useEffect(() => {
    if (activeTab === 'planner') {
      loadWeeklyPlanner();
    }
  }, [activeTab, loadWeeklyPlanner]);

  const toggleCuisine = (c) => {
    setSelectedCuisines((prev) =>
      prev.includes(c) ? prev.filter((item) => item !== c) : [...prev, c]
    );
  };

  const handleSavePrefs = async () => {
    if (onUpdatePreferences) {
      await onUpdatePreferences({
        foodPreference: dietPref,
        favoriteCuisines: selectedCuisines,
      });
    }
    loadAIRecommendations();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Sub-navigation Tabs */}
      <section className="card" style={{ padding: '14px 20px' }}>
        <div className="filter-bar">
          <div>
            <h2 className="card-title">AI Meal Advisor & Weekly Planner</h2>
            <p className="card-subtitle">
              Personalized meal guidance calibrated to your {formatINR(metrics.remainingBalance)} remaining
              wallet & {metrics.daysRemaining} day{metrics.daysRemaining === 1 ? '' : 's'} left.
            </p>
          </div>

          <div className="chip-group">
            <button
              type="button"
              className={`chip ${activeTab === 'ai' ? 'active' : ''}`}
              onClick={() => setActiveTab('ai')}
            >
              <Sparkles size={13} style={{ marginRight: 5, verticalAlign: -2 }} />
              AI Meal Recommendations
            </button>
            <button
              type="button"
              className={`chip ${activeTab === 'planner' ? 'active' : ''}`}
              onClick={() => setActiveTab('planner')}
            >
              <CalendarRange size={13} style={{ marginRight: 5, verticalAlign: -2 }} />
              Weekly Meal Planner
            </button>
          </div>
        </div>
      </section>

      {activeTab === 'ai' ? (
        <>
          {/* Preference Controls */}
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <h3 className="card-title" style={{ fontSize: 15.5 }}>
                Tune Your Meal Context
              </h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleSavePrefs}>
                Save Preferences to Profile
              </button>
            </div>

            <div className="form-grid">
              <div className="form-field">
                <span className="form-label">Meal Slot</span>
                <div className="chip-group">
                  {MEAL_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className={`chip ${mealSlot === slot ? 'active' : ''}`}
                      onClick={() => setMealSlot(slot)}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-field">
                <span className="form-label">Food Preference & Max Price</span>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                  <div className="chip-group">
                    {['All', 'Veg', 'Non-Veg'].map((pref) => (
                      <button
                        key={pref}
                        type="button"
                        className={`chip ${dietPref === pref ? 'active' : ''}`}
                        onClick={() => setDietPref(pref)}
                      >
                        {pref}
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    min="40"
                    max="500"
                    className="input"
                    style={{ width: 145 }}
                    placeholder="Max ₹ (auto)"
                    value={maxPriceOverride}
                    onChange={(e) => setMaxPriceOverride(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-field full">
                <span className="form-label">Preferred Cuisines (boosts match score)</span>
                <div className="chip-group">
                  {CUISINE_OPTIONS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`chip ${selectedCuisines.includes(c) ? 'active' : ''}`}
                      onClick={() => toggleCuisine(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* AI Coach Banner */}
          {aiData && (
            <section
              className="card"
              style={{
                background: 'linear-gradient(135deg, #FFF7EF 0%, #FFEAD5 100%)',
                borderColor: 'var(--status-success-border)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                <div className="summary-icon" style={{ backgroundColor: '#FFFFFF' }}>
                  <Cpu size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-deep)', textTransform: 'uppercase' }}>
                      {aiData.engineUsed === 'llm_hybrid'
                        ? 'AI Coach · LLM + Budget Engine'
                        : 'BiteBalance Structured AI Budget Engine'}
                    </span>
                    <span className="progress-percent-badge">
                      Smart Meal Target: ≤ {formatINR(aiData.smartMealTarget)}
                    </span>
                  </div>
                  <div className="font-display" style={{ fontSize: 18, fontWeight: 800, marginTop: 6 }}>
                    {aiData.budgetHeadline}
                  </div>
                  <p style={{ fontSize: 13.8, color: '#5E3418', marginTop: 6, lineHeight: 1.55 }}>
                    {aiData.aiCoachNote}
                  </p>
                </div>
              </div>
            </section>
          )}

          {aiError && (
            <div className="alert-card danger" style={{ marginBottom: 0 }}>
              <span>{aiError}</span>
            </div>
          )}

          {/* Recommended Dishes */}
          {aiLoading ? (
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="spinner" />
              <span>Analyzing your wallet runway, order history & preferences...</span>
            </div>
          ) : (
            <div className="two-col-grid">
              {(aiData?.recommendations || []).map((rec) => (
                <article
                  key={rec.id}
                  className="card"
                  style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 800,
                          padding: '4px 10px',
                          borderRadius: 999,
                          backgroundColor: 'var(--accent-secondary)',
                          color: 'var(--accent-deep)',
                        }}
                      >
                        {rec.matchScore}% Budget Match
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5 }}>
                        <span className={`veg-dot ${rec.is_veg ? '' : 'nonveg'}`} />
                        <span className="category-badge">{rec.category}</span>
                      </span>
                    </div>

                    <h3 className="card-title" style={{ fontSize: 17, marginTop: 10 }}>
                      {rec.name}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 3 }}>
                      <strong style={{ color: 'var(--accent-deep)' }}>{rec.restaurant_name}</strong>
                      <span>·</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <Star size={12} fill="currentColor" color="var(--accent-primary)" /> {rec.restaurant_rating}
                      </span>
                      <span>·</span>
                      <span>{rec.cuisine}</span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 8 }}>
                      {rec.description}
                    </p>

                    {rec.reasons && rec.reasons.length > 0 && (
                      <div
                        style={{
                          marginTop: 12,
                          padding: '10px 12px',
                          borderRadius: 10,
                          backgroundColor: 'var(--bg-main)',
                          border: '1px solid var(--border-light)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 5,
                        }}
                      >
                        {rec.reasons.map((reason, idx) => (
                          <div
                            key={idx}
                            style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--text-main)' }}
                          >
                            <CheckCircle2 size={13} color="var(--accent-primary)" style={{ flexShrink: 0 }} />
                            <span>{reason}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: 12,
                      borderTop: '1px solid var(--border-light)',
                      gap: 10,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div className="font-display" style={{ fontSize: 20, fontWeight: 800 }}>
                        {formatINR(rec.price)}
                      </div>
                      <div style={{ fontSize: 11.5, color: rec.fitsWallet ? 'var(--text-secondary)' : '#DC2626' }}>
                        {rec.fitsWallet
                          ? `Leaves ${formatINR(rec.postOrderRemaining)} (${formatINR(rec.newDailyAllowance)}/day)`
                          : 'Exceeds remaining food wallet'}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        onAddToCart(rec, {
                          id: rec.restaurant_id,
                          name: rec.restaurant_name,
                        })
                      }
                    >
                      <Plus size={14} />
                      Add to Cart
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : (
        /* Weekly Meal Planner Tab */
        <>
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="filter-bar">
              <div>
                <h3 className="card-title">7-Day Student Meal Plan</h3>
                <p className="card-subtitle">
                  Balanced Breakfast, Lunch, Snacks & Dinner options tailored to your budget mode
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setVariation((v) => v + 1)}
              >
                <RefreshCw size={14} />
                Shuffle Week Menu
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div className="chip-group">
                {[
                  { id: 'ultra_saver', label: 'Ultra-Saver (~₹230/day)' },
                  { id: 'daily_limit', label: `My Daily Limit (${formatINR(metrics.dailyAllowance)}/day)` },
                  { id: 'balanced', label: 'Balanced (~₹320/day)' },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    className={`chip ${planMode === mode.id ? 'active' : ''}`}
                    onClick={() => setPlanMode(mode.id)}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 600, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={vegOnlyPlan}
                  onChange={(e) => setVegOnlyPlan(e.target.checked)}
                  style={{ width: 16, height: 16, accentColor: '#15803D' }}
                />
                Pure Veg Plan
              </label>
            </div>

            {plannerData && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: 12,
                  padding: 14,
                  borderRadius: 14,
                  backgroundColor: 'var(--bg-main)',
                  border: '1px solid var(--border-light)',
                }}
              >
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Estimated Weekly Total</div>
                  <div className="font-display" style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent-deep)' }}>
                    {formatINR(plannerData.weeklyCost)}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Avg Cost / Day (4 meals)</div>
                  <div className="font-display" style={{ fontSize: 20, fontWeight: 800 }}>
                    {formatINR(plannerData.avgDayCost)}/day
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Current Wallet Left</div>
                  <div className="font-display" style={{ fontSize: 20, fontWeight: 800 }}>
                    {formatINR(metrics.remainingBalance)}
                  </div>
                </div>
              </div>
            )}
          </section>

          {plannerLoading ? (
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="spinner" />
              <span>Building your 7-day affordable meal plan...</span>
            </div>
          ) : (
            <div className="planner-grid">
              {(plannerData?.days || []).map((dayObj) => (
                <article key={dayObj.day} className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 className="font-display" style={{ fontSize: 16.5, fontWeight: 800 }}>
                      {dayObj.day}
                    </h4>
                    <span
                      className="category-badge"
                      style={{
                        backgroundColor: dayObj.withinDailyTarget
                          ? 'var(--accent-secondary)'
                          : 'var(--status-warning-bg)',
                        color: dayObj.withinDailyTarget ? 'var(--accent-deep)' : '#B45309',
                      }}
                    >
                      <Wallet size={11} /> {formatINR(dayObj.dayTotal)}/day
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {['Breakfast', 'Lunch', 'Snacks', 'Dinner'].map((slot) => {
                      const meal = dayObj.meals?.[slot];
                      if (!meal) return null;
                      return (
                        <div
                          key={slot}
                          style={{
                            padding: '10px 12px',
                            borderRadius: 11,
                            backgroundColor: 'var(--bg-main)',
                            border: '1px solid var(--border-light)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 10,
                          }}
                        >
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-deep)', textTransform: 'uppercase' }}>
                              {slot}
                            </div>
                            <div
                              style={{
                                fontSize: 13,
                                fontWeight: 700,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                              title={meal.name}
                            >
                              {meal.name}
                            </div>
                            <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                              {meal.restaurant_name} · <strong>{formatINR(meal.price)}</strong>
                            </div>
                          </div>

                          <button
                            type="button"
                            className="icon-btn"
                            title={`Order ${meal.name}`}
                            aria-label={`Add ${meal.name} to cart`}
                            onClick={() =>
                              onAddToCart(meal, {
                                id: meal.restaurant_id,
                                name: meal.restaurant_name,
                              })
                            }
                            style={{
                              backgroundColor: 'var(--accent-secondary)',
                              color: 'var(--accent-deep)',
                              borderColor: 'var(--status-success-border)',
                            }}
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
