import React, { useState } from 'react';
import { Wallet, ArrowRight, Info, LogOut, Sparkles } from 'lucide-react';
import { BrandLogo } from './FoodVisual';
import { formatINR, getMonthBoundaries } from '../utils/budgetUtils';

const QUICK_PERCENTAGES = [30, 40, 50, 60];

export default function InitialBudgetSetup({ user, onCompleteSetup, onLogout }) {
  const [pocketInput, setPocketInput] = useState(
    String(user?.pocketMoney > 0 ? user.pocketMoney : 12000)
  );
  const [foodInput, setFoodInput] = useState(
    String(user?.monthlyBudget > 0 ? user.monthlyBudget : 6000)
  );
  const [foodPreference, setFoodPreference] = useState(user?.foodPreference || 'All');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const now = new Date();
  const { daysInMonth } = getMonthBoundaries(now.getFullYear(), now.getMonth());
  const daysRemaining = Math.max(1, daysInMonth - now.getDate() + 1);

  const numericPocket = Math.max(0, Number(pocketInput) || 0);
  const numericFood = Math.max(0, Number(foodInput) || 0);
  const otherExpensesAndSavings = Math.max(0, numericPocket - numericFood);
  const allocationPct =
    numericPocket > 0 ? Math.min(100, Math.round((numericFood / numericPocket) * 100)) : 0;
  const recommendedDaily = numericFood > 0 ? Math.round(numericFood / daysRemaining) : 0;

  const handlePercentageSelect = (pct) => {
    if (numericPocket <= 0) {
      setError('Enter your monthly pocket money first.');
      return;
    }
    setError('');
    setFoodInput(String(Math.round((numericPocket * pct) / 100)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const pVal = Number(pocketInput);
    const fVal = Number(foodInput);

    if (Number.isNaN(pVal) || pVal <= 0) {
      setError('Total monthly pocket money must be greater than ₹0.');
      return;
    }
    if (Number.isNaN(fVal) || fVal <= 0) {
      setError('Allocated monthly food budget must be greater than ₹0.');
      return;
    }
    if (fVal > pVal) {
      setError('Food budget cannot exceed your total monthly pocket money.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await onCompleteSetup({
        pocketMoney: Math.round(pVal),
        monthlyBudget: Math.round(fVal),
        foodPreference,
      });
    } catch (err) {
      setError(err.message || 'Could not save your food budget.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="auth-page">
      <div
        style={{
          maxWidth: 720,
          width: '100%',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BrandLogo size={36} iconSize={18} />
          <span className="brand-name">BiteBalance</span>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onLogout}>
          <LogOut size={14} />
          Log Out
        </button>
      </div>

      <div className="auth-container">
        <div className="auth-card auth-card-wide">
          <div className="hero-badge" style={{ marginBottom: 14 }}>
            <Wallet size={14} />
            <span>Step 1 of 1 · Configure Your Food Wallet</span>
          </div>

          <h1 className="font-display" style={{ fontSize: 26, fontWeight: 800 }}>
            Welcome, {user?.fullName || 'Student'}! Let&apos;s set up your monthly food budget.
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14.5, marginTop: 6, marginBottom: 22 }}>
            Tell us your monthly pocket money and how much you want to reserve specifically for food.
            BiteBalance automatically calculates your daily limit and tracks every order.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="setup-pocket-money">
                  Total Monthly Pocket Money (₹)
                </label>
                <input
                  id="setup-pocket-money"
                  type="number"
                  min="1"
                  step="100"
                  className="input"
                  value={pocketInput}
                  onChange={(e) => {
                    setPocketInput(e.target.value);
                    setError('');
                  }}
                  placeholder="e.g., 12000"
                />
                <span className="form-hint">Monthly allowance, stipend, or part-time earnings.</span>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="setup-food-budget">
                  Amount Allocated for Food (₹)
                </label>
                <input
                  id="setup-food-budget"
                  type="number"
                  min="1"
                  step="100"
                  className="input"
                  value={foodInput}
                  onChange={(e) => {
                    setFoodInput(e.target.value);
                    setError('');
                  }}
                  placeholder="e.g., 6000"
                />
                <span className="form-hint">Dedicated balance for restaurant orders & daily meals.</span>
              </div>

              <div className="form-field full">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="form-label">Quick Food Allocation</span>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--accent-deep)' }}>
                    {allocationPct}% for food
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="1"
                  className="range-slider"
                  value={allocationPct || 50}
                  disabled={numericPocket <= 0}
                  onChange={(e) => handlePercentageSelect(Number(e.target.value))}
                />
                <div className="chip-group" style={{ marginTop: 4 }}>
                  {QUICK_PERCENTAGES.map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      className={`chip ${allocationPct === pct ? 'active' : ''}`}
                      onClick={() => handlePercentageSelect(pct)}
                    >
                      {pct}% for food
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-field full">
                <span className="form-label">Dietary Preference (for AI Meal Picks)</span>
                <div className="chip-group">
                  {['All', 'Veg', 'Non-Veg'].map((pref) => (
                    <button
                      key={pref}
                      type="button"
                      className={`chip ${foodPreference === pref ? 'active' : ''}`}
                      onClick={() => setFoodPreference(pref)}
                    >
                      {pref === 'All' ? 'All Meals (Veg & Non-Veg)' : pref}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Allocation Preview */}
            <div
              style={{
                marginTop: 20,
                padding: 18,
                borderRadius: 16,
                backgroundColor: 'var(--bg-main)',
                border: '1px solid var(--border-light)',
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 12,
              }}
            >
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Monthly Food Budget</div>
                <div className="font-display" style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent-deep)' }}>
                  {formatINR(numericFood)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Other Expenses & Savings</div>
                <div className="font-display" style={{ fontSize: 20, fontWeight: 800 }}>
                  {formatINR(otherExpensesAndSavings)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Daily Limit ({daysRemaining}d left)
                </div>
                <div className="font-display" style={{ fontSize: 20, fontWeight: 800 }}>
                  {formatINR(recommendedDaily)}/day
                </div>
              </div>
            </div>

            {error && (
              <div className="alert-card danger" style={{ marginTop: 16, marginBottom: 0, padding: '11px 14px' }}>
                <Info size={16} color="#DC2626" style={{ flexShrink: 0, marginTop: 2 }} />
                <span style={{ fontSize: 13.5, color: '#991B1B', fontWeight: 500 }}>{error}</span>
              </div>
            )}

            <div style={{ marginTop: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--text-secondary)' }}>
                <Sparkles size={14} color="var(--accent-primary)" />
                You can adjust your food budget anytime in My Food Wallet or Settings.
              </span>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? <span className="spinner" style={{ borderTopColor: '#fff' }} /> : null}
                {saving ? 'Saving Wallet...' : 'Save & Open Dashboard'}
                <ArrowRight size={16} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
