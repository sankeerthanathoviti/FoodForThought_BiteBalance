import React from 'react';
import { Wallet, Receipt, PiggyBank, CalendarClock } from 'lucide-react';
import { formatINR } from '../utils/budgetUtils';

export default function SummaryCards({ metrics }) {
  const {
    monthlyBudget,
    totalSpent,
    remainingBalance,
    dailyAllowance,
    daysRemaining,
    utilizationPercent,
    monthExpenses,
  } = metrics;

  const balanceTone =
    remainingBalance <= 0
      ? 'danger'
      : utilizationPercent >= 70
      ? 'warning'
      : 'default';

  return (
    <section className="summary-grid" aria-label="Monthly budget summary">
      <div className="summary-card">
        <div className="summary-card-top">
          <span className="summary-label">Monthly Food Budget</span>
          <div className="summary-icon">
            <Wallet size={18} />
          </div>
        </div>
        <div className="summary-value">{formatINR(monthlyBudget)}</div>
        <div className="summary-meta">Allocated for this month</div>
      </div>

      <div className="summary-card">
        <div className="summary-card-top">
          <span className="summary-label">Total Spent</span>
          <div className={`summary-icon ${utilizationPercent >= 90 ? 'danger' : utilizationPercent >= 70 ? 'warning' : ''}`}>
            <Receipt size={18} />
          </div>
        </div>
        <div className="summary-value">{formatINR(totalSpent)}</div>
        <div className="summary-meta">
          Across {monthExpenses.length} order{monthExpenses.length === 1 ? '' : 's'} / meal{monthExpenses.length === 1 ? '' : 's'}
        </div>
      </div>

      <div className="summary-card">
        <div className="summary-card-top">
          <span className="summary-label">Remaining Balance</span>
          <div className={`summary-icon ${balanceTone === 'danger' ? 'danger' : balanceTone === 'warning' ? 'warning' : ''}`}>
            <PiggyBank size={18} />
          </div>
        </div>
        <div
          className="summary-value"
          style={{
            color: remainingBalance < 0 ? '#DC2626' : 'var(--text-main)',
          }}
        >
          {formatINR(remainingBalance)}
        </div>
        <div className="summary-meta">
          {remainingBalance >= 0
            ? `${Math.max(0, Math.round(100 - utilizationPercent))}% of budget left`
            : `Over budget by ${formatINR(Math.abs(remainingBalance))}`}
        </div>
      </div>

      <div className="summary-card">
        <div className="summary-card-top">
          <span className="summary-label">Daily Allowance</span>
          <div className="summary-icon">
            <CalendarClock size={18} />
          </div>
        </div>
        <div className="summary-value">{formatINR(dailyAllowance)}</div>
        <div className="summary-meta">
          Recommended / day ({daysRemaining} day{daysRemaining === 1 ? '' : 's'} left)
        </div>
      </div>
    </section>
  );
}
