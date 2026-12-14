import React from 'react';
import {
  PlusCircle,
  Wallet,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import SummaryCards from './SummaryCards';
import BudgetAlerts from './BudgetAlerts';
import ExpenseList from './ExpenseList';
import { formatINR } from '../utils/budgetUtils';

export default function Dashboard({
  metrics,
  budgetSettings,
  onNavigate,
  onEditExpense,
  onDeleteExpense,
}) {
  const {
    monthExpenses,
    monthlyBudget,
    totalSpent,
    remainingBalance,
    daysRemaining,
    dailyAllowance,
    utilizationPercent,
    avgDailySpend,
    trackStatus,
    trackMessage,
  } = metrics;

  const clampedBarWidth = Math.min(100, Math.max(0, utilizationPercent));
  const barTone =
    utilizationPercent >= 90 ? 'danger' : utilizationPercent >= 70 ? 'warning' : '';

  return (
    <div>
      <SummaryCards metrics={metrics} />

      <BudgetAlerts
        utilizationPercent={utilizationPercent}
        monthlyBudget={monthlyBudget}
        alertsEnabled={budgetSettings.alertsEnabled}
      />

      {/* Prominent Budget Progress Bar Card */}
      <section className="card progress-card" aria-label="Monthly budget progress">
        <div className="progress-header">
          <div>
            <h2 className="card-title">Monthly Budget Utilization</h2>
            <p className="card-subtitle">
              {formatINR(totalSpent)} spent out of {formatINR(monthlyBudget)} allocated
            </p>
          </div>

          <span className={`progress-percent-badge ${barTone}`}>
            {utilizationPercent.toFixed(1)}% utilized
          </span>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={Math.round(clampedBarWidth)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`progress-fill ${barTone}`}
            style={{ width: `${clampedBarWidth}%` }}
          />
        </div>

        <div className="progress-footer">
          <span>
            {remainingBalance >= 0
              ? `${formatINR(remainingBalance)} remaining for ${daysRemaining} day${daysRemaining === 1 ? '' : 's'}`
              : `Exceeded monthly food budget by ${formatINR(Math.abs(remainingBalance))}`}
          </span>
          <span>Alert thresholds: 70% reminder · 90% warning · 100% limit</span>
        </div>
      </section>

      <div className="dashboard-split">
        {/* Recent Expenses */}
        <section className="card" aria-label="Recent food expenses">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Food Expenses</h2>
              <p className="card-subtitle">Your latest logged meals & snacks this month</p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onNavigate('add-expense')}
              >
                <PlusCircle size={15} />
                Add Expense
              </button>
            </div>
          </div>

          <ExpenseList
            expenses={monthExpenses}
            onEdit={onEditExpense}
            onDelete={onDeleteExpense}
            showFilters={false}
            limit={6}
            emptyTitle="No meals logged this month"
            emptyText="Start tracking your canteen meals, mess fees, and coffee runs."
            onQuickAdd={() => onNavigate('add-expense')}
          />

          {monthExpenses.length > 6 && (
            <div style={{ marginTop: 14, textAlign: 'right' }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onNavigate('add-expense')}
              >
                View all {monthExpenses.length} expenses
                <ArrowRight size={14} />
              </button>
            </div>
          )}
        </section>

        {/* Right Column: Daily Allowance & Wallet Quick Snapshot */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section className="card" aria-label="Daily allowance guidance">
            <div className="card-header">
              <div>
                <h2 className="card-title">Daily Allowance Check</h2>
                <p className="card-subtitle">Smart pace guidance until month-end</p>
              </div>
              <div className="summary-icon">
                <TrendingUp size={18} />
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
                marginBottom: 14,
              }}
            >
              <div
                style={{
                  padding: 14,
                  borderRadius: 12,
                  backgroundColor: 'var(--bg-main)',
                  border: '1px solid var(--border-light)',
                }}
              >
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Days Left in Month
                </div>
                <div className="font-display" style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>
                  {daysRemaining} day{daysRemaining === 1 ? '' : 's'}
                </div>
              </div>

              <div
                style={{
                  padding: 14,
                  borderRadius: 12,
                  backgroundColor: 'var(--bg-main)',
                  border: '1px solid var(--border-light)',
                }}
              >
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Your Avg / Day
                </div>
                <div className="font-display" style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>
                  {formatINR(avgDailySpend)}
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                padding: '13px 14px',
                borderRadius: 12,
                backgroundColor:
                  trackStatus === 'exhausted'
                    ? 'var(--status-danger-bg)'
                    : trackStatus === 'tight' || trackStatus === 'ahead'
                    ? 'var(--status-warning-bg)'
                    : 'var(--accent-secondary)',
                color:
                  trackStatus === 'exhausted'
                    ? '#9e4444'
                    : trackStatus === 'tight' || trackStatus === 'ahead'
                    ? '#8d6418'
                    : 'var(--accent-sage-deep)',
                fontSize: 13.5,
                fontWeight: 500,
              }}
            >
              {trackStatus === 'on_track' ? (
                <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              ) : (
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              )}
              <div>
                <div>{trackMessage}</div>
                <div style={{ fontSize: 12, opacity: 0.85, marginTop: 4 }}>
                  Recommended limit: <strong>{formatINR(dailyAllowance)}/day</strong>
                </div>
              </div>
            </div>
          </section>

          <section className="card" aria-label="Food wallet summary">
            <div className="card-header" style={{ marginBottom: 12 }}>
              <div>
                <h2 className="card-title">Food Wallet Allocation</h2>
                <p className="card-subtitle">
                  {formatINR(budgetSettings.monthlyBudget)} food budget from{' '}
                  {formatINR(budgetSettings.pocketMoney)} pocket money
                </p>
              </div>
              <div className="summary-icon">
                <Wallet size={18} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onNavigate('wallet')}
              >
                Manage Food Wallet
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => onNavigate('history')}
              >
                Spending Analytics
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
