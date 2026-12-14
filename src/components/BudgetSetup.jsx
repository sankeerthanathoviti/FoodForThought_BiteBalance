import React, { useState, useEffect } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { formatINR } from '../utils/budgetUtils';

const QUICK_PERCENTAGES = [30, 40, 50, 60];

export default function BudgetSetup({ pocketMoney, monthlyBudget, onSave }) {
  const [pocketInput, setPocketInput] = useState(String(pocketMoney ?? 12000));
  const [foodInput, setFoodInput] = useState(String(monthlyBudget ?? 6000));
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setPocketInput(String(pocketMoney ?? 12000));
    setFoodInput(String(monthlyBudget ?? 6000));
  }, [pocketMoney, monthlyBudget]);

  const numericPocket = Math.max(0, Number(pocketInput) || 0);
  const numericFood = Math.max(0, Number(foodInput) || 0);
  const allocationPct =
    numericPocket > 0 ? Math.min(100, Math.round((numericFood / numericPocket) * 100)) : 0;

  const handlePercentageSelect = (pct) => {
    if (numericPocket <= 0) {
      setError('Enter your monthly pocket money first to calculate a percentage.');
      return;
    }
    setError('');
    setSavedNotice(false);
    const computed = Math.round((numericPocket * pct) / 100);
    setFoodInput(String(computed));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const pVal = Number(pocketInput);
    const fVal = Number(foodInput);

    if (Number.isNaN(pVal) || pVal <= 0) {
      setError('Monthly pocket money must be greater than ₹0.');
      return;
    }
    if (Number.isNaN(fVal) || fVal <= 0) {
      setError('Monthly food budget must be greater than ₹0.');
      return;
    }
    if (fVal > pVal) {
      setError('Food budget cannot exceed your total monthly pocket money.');
      return;
    }

    setError('');
    onSave({
      pocketMoney: Math.round(pVal),
      monthlyBudget: Math.round(fVal),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-field">
          <label className="form-label" htmlFor="pocket-money-input">
            Total Monthly Pocket Money (₹)
          </label>
          <input
            id="pocket-money-input"
            type="number"
            min="1"
            step="100"
            className="input"
            value={pocketInput}
            onChange={(e) => {
              setPocketInput(e.target.value);
              setError('');
              setSavedNotice(false);
            }}
            placeholder="e.g., 12000"
          />
          <span className="form-hint">Your total allowance from home, stipend, or part-time work.</span>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="food-budget-input">
            Allocated Monthly Food Budget (₹)
          </label>
          <input
            id="food-budget-input"
            type="number"
            min="1"
            step="100"
            className="input"
            value={foodInput}
            onChange={(e) => {
              setFoodInput(e.target.value);
              setError('');
              setSavedNotice(false);
            }}
            placeholder="e.g., 6000"
          />
          <span className="form-hint">
            Reserved specifically for meals, mess, snacks, and groceries.
          </span>
        </div>

        <div className="form-field full">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="form-label">Food Share of Pocket Money</span>
            <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--accent-sage-deep)' }}>
              {allocationPct}% ({formatINR(numericFood)} / {formatINR(numericPocket)})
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
            aria-label="Food budget allocation percentage"
          />

          <div className="chip-group" style={{ marginTop: 6 }}>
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
      </div>

      {error && (
        <div
          className="alert-card danger"
          style={{ marginTop: 16, marginBottom: 0, padding: '12px 14px' }}
        >
          <Info size={16} color="#b44f4f" style={{ flexShrink: 0, marginTop: 2 }} />
          <span style={{ fontSize: 13.5, color: '#9c4343', fontWeight: 500 }}>{error}</span>
        </div>
      )}

      {savedNotice && (
        <div
          className="alert-card info"
          style={{ marginTop: 16, marginBottom: 0, padding: '12px 14px' }}
        >
          <CheckCircle2 size={16} color="var(--accent-sage-deep)" style={{ flexShrink: 0, marginTop: 2 }} />
          <span style={{ fontSize: 13.5, color: 'var(--accent-sage-deep)', fontWeight: 600 }}>
            Monthly food wallet updated! Remaining balance and daily allowance recalculated.
          </span>
        </div>
      )}

      <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 12 }}>
        <button type="submit" className="btn btn-primary">
          Save Food Budget
        </button>
      </div>
    </form>
  );
}
