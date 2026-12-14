import React from 'react';
import { Wallet, ShieldCheck, CalendarClock, ArrowRight } from 'lucide-react';
import BudgetSetup from './BudgetSetup';
import BudgetAlerts from './BudgetAlerts';
import { formatINR } from '../utils/budgetUtils';

export default function FoodWallet({
  budgetSettings,
  metrics,
  onSaveBudget,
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
                How your monthly pocket money is divided between food and other essentials.
              </p>
            </div>
            <div className="summary-icon">
              <Wallet size={18} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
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
              <span style={{ color: 'var(--accent-sage-deep)', fontSize: 13.5, fontWeight: 600 }}>
                Reserved for Food ({foodShare}%)
              </span>
              <strong className="font-display" style={{ color: 'var(--accent-sage-deep)' }}>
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
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
                marginTop: 4,
              }}
            >
              <div
                style={{
                  padding: '14px',
                  borderRadius: 12,
                  border: '1px solid var(--border-light)',
                  backgroundColor: '#fff',
                }}
              >
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Spent So Far</div>
                <div className="font-display" style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>
                  {formatINR(totalSpent)}
                </div>
              </div>

              <div
                style={{
                  padding: '14px',
                  borderRadius: 12,
                  border: '1px solid var(--border-light)',
                  backgroundColor: '#fff',
                }}
              >
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Remaining Balance</div>
                <div
                  className="font-display"
                  style={{
                    fontSize: 20,
                    fontWeight: 700,
                    marginTop: 4,
                    color: remainingBalance < 0 ? '#b45353' : 'var(--text-main)',
                  }}
                >
                  {formatINR(remainingBalance)}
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
              color: 'var(--accent-sage-deep)',
              fontSize: 13.5,
              fontWeight: 500,
              marginBottom: 18,
            }}
          >
            <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{trackMessage}</span>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('add-expense')}
          >
            Record a Meal Expense
            <ArrowRight size={16} />
          </button>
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
    </div>
  );
}
