import React, { useState } from 'react';
import { Wallet, ShieldCheck, CalendarClock, ArrowRight, PlusCircle, X } from 'lucide-react';
import BudgetSetup from './BudgetSetup';
import BudgetAlerts from './BudgetAlerts';
import { ExpenseForm } from './AddExpense';
import { formatINR } from '../utils/budgetUtils';

export default function FoodWallet({
  budgetSettings,
  metrics,
  onSaveBudget,
  onAddManualExpense,
  onNavigate,
}) {
  const { pocketMoney, monthlyBudget, alertsEnabled } = budgetSettings;
  const {
    totalSpent,
    remainingBalance,
    daysRemaining,
    dailyAllowance,
    utilizationPercent,
    trackMessage,
  } = metrics;

  const [showManualModal, setShowManualModal] = useState(false);

  const nonFoodReserve = Math.max(0, pocketMoney - monthlyBudget);
  const foodShare = pocketMoney > 0 ? Math.round((monthlyBudget / pocketMoney) * 100) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <BudgetAlerts
        utilizationPercent={utilizationPercent}
        monthlyBudget={monthlyBudget}
        alertsEnabled={alertsEnabled}
      />

      <div className="two-col-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Monthly Food Wallet Overview</h2>
              <p className="card-subtitle">
                Automatically updated every time you confirm a restaurant order.
              </p>
            </div>
            <div className="summary-icon">
              <Wallet size={18} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px 14px',
                borderRadius: 12,
                backgroundColor: 'var(--bg-main)',
                border: '1px solid var(--border-light)',
              }}
            >
              <span style={{ color: 'var(--text-secondary)', fontSize: 13.5 }}>
                Total Monthly Pocket Money
              </span>
              <strong className="font-display">{formatINR(pocketMoney)}</strong>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px 14px',
                borderRadius: 12,
                backgroundColor: 'var(--accent-secondary)',
                border: '1px solid var(--status-success-border)',
              }}
            >
              <span style={{ color: 'var(--accent-deep)', fontSize: 13.5, fontWeight: 600 }}>
                Reserved for Food ({foodShare}%)
              </span>
              <strong className="font-display" style={{ color: 'var(--accent-deep)' }}>
                {formatINR(monthlyBudget)}
              </strong>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px 14px',
                borderRadius: 12,
                backgroundColor: 'var(--bg-main)',
                border: '1px solid var(--border-light)',
              }}
            >
              <span style={{ color: 'var(--text-secondary)', fontSize: 13.5 }}>
                Non-Food Pocket Money (Books, Travel, Savings)
              </span>
              <strong className="font-display">{formatINR(nonFoodReserve)}</strong>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 10,
                marginTop: 4,
              }}
            >
              <div
                style={{
                  padding: '13px',
                  borderRadius: 12,
                  border: '1px solid var(--border-light)',
                  backgroundColor: '#fff',
                }}
              >
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Spent So Far</div>
                <div className="font-display" style={{ fontSize: 19, fontWeight: 700, marginTop: 4 }}>
                  {formatINR(totalSpent)}
                </div>
              </div>

              <div
                style={{
                  padding: '13px',
                  borderRadius: 12,
                  border: '1px solid var(--border-light)',
                  backgroundColor: '#fff',
                }}
              >
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Remaining</div>
                <div
                  className="font-display"
                  style={{
                    fontSize: 19,
                    fontWeight: 700,
                    marginTop: 4,
                    color: remainingBalance < 0 ? '#DC2626' : 'var(--text-main)',
                  }}
                >
                  {formatINR(remainingBalance)}
                </div>
              </div>

              <div
                style={{
                  padding: '13px',
                  borderRadius: 12,
                  border: '1px solid var(--border-light)',
                  backgroundColor: '#fff',
                }}
              >
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Budget Used</div>
                <div className="font-display" style={{ fontSize: 19, fontWeight: 700, marginTop: 4, color: 'var(--accent-deep)' }}>
                  {utilizationPercent.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Daily Allowance Calculator</h2>
              <p className="card-subtitle">
                Dynamic daily food limit to help your balance last all month.
              </p>
            </div>
            <div className="summary-icon">
              <CalendarClock size={18} />
            </div>
          </div>

          <div
            style={{
              padding: '18px',
              borderRadius: 14,
              backgroundColor: 'var(--bg-main)',
              border: '1px solid var(--border-light)',
              marginBottom: 16,
            }}
          >
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 500 }}>
              Recommended Daily Spending
            </div>
            <div className="font-display" style={{ fontSize: 32, fontWeight: 800, marginTop: 4 }}>
              {formatINR(dailyAllowance)}
              <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>
                {' '}
                / day
              </span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 8 }}>
              {formatINR(Math.max(0, remainingBalance))} remaining ÷ {daysRemaining} day
              {daysRemaining === 1 ? '' : 's'} left in this month
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
              padding: '12px 14px',
              borderRadius: 12,
              backgroundColor: 'var(--accent-secondary)',
              color: 'var(--accent-deep)',
              fontSize: 13.5,
              fontWeight: 500,
              marginBottom: 18,
            }}
          >
            <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{trackMessage}</span>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('restaurants')}
            >
              Order from Restaurants
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setShowManualModal(true)}
              title="Optional secondary entry for offline cash/mess meals"
            >
              <PlusCircle size={14} />
              Log Offline Meal
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Set or Edit Monthly Food Budget</h2>
            <p className="card-subtitle">
              Adjust your pocket money or reserve percentage anytime. Changes reflect immediately across BiteBalance.
            </p>
          </div>
        </div>

        <BudgetSetup
          pocketMoney={pocketMoney}
          monthlyBudget={monthlyBudget}
          onSave={onSaveBudget}
        />
      </div>

      {/* Optional Secondary Offline Expense Modal */}
      {showManualModal && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Log optional offline meal expense"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowManualModal(false);
          }}
        >
          <div className="modal-card">
            <div className="card-header" style={{ marginBottom: 14 }}>
              <div>
                <h2 className="card-title">Log Offline Meal (Optional)</h2>
                <p className="card-subtitle">
                  Use this only for cash canteen or hostel mess payments outside restaurant ordering.
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowManualModal(false)}
                aria-label="Close modal"
              >
                <X size={17} />
              </button>
            </div>

            <ExpenseForm
              onSubmit={async (payload) => {
                await onAddManualExpense(payload);
                setShowManualModal(false);
              }}
              onCancel={() => setShowManualModal(false)}
              submitLabel="Record Offline Expense"
            />
          </div>
        </div>
      )}
    </div>
  );
}
