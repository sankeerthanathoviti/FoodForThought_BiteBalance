import React, { useEffect, useState } from 'react';
import {
  Store,
  Wallet,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Plus,
  IndianRupee,
} from 'lucide-react';
import SummaryCards from './SummaryCards';
import BudgetAlerts from './BudgetAlerts';
import ExpenseList from './ExpenseList';
import { api } from '../services/api';
import { formatINR } from '../utils/budgetUtils';

export default function Dashboard({
  metrics,
  budgetSettings,
  orders,
  onNavigate,
  onEditExpense,
  onDeleteExpense,
  onAddToCart,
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

  const [aiPicks, setAiPicks] = useState([]);
  const [aiNote, setAiNote] = useState('');

  useEffect(() => {
    let active = true;
    api
      .getAIRecommendations({ mealSlot: 'All' })
      .then((res) => {
        if (active) {
          setAiPicks((res.recommendations || []).slice(0, 3));
          setAiNote(res.aiCoachNote || '');
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [totalSpent, monthlyBudget]);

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

      {/* AI Budget Picks Strip */}
      {aiPicks.length > 0 && (
        <section
          className="card"
          style={{
            marginBottom: 20,
            background: 'linear-gradient(135deg, #FFF9F4 0%, #FFF1E4 100%)',
            borderColor: 'var(--status-success-border)',
          }}
          aria-label="AI meal recommendations for your budget"
        >
          <div className="card-header" style={{ marginBottom: 14 }}>
            <div>
              <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Sparkles size={17} color="var(--accent-primary)" />
                AI Picks For Your Remaining Budget
              </h2>
              <p className="card-subtitle" style={{ color: '#6E3B1B' }}>
                {aiNote || `Smart picks aligned with your ${formatINR(dailyAllowance)}/day limit`}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate('affordable')}
              >
                <IndianRupee size={13} />
                Under ₹100 Meals
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onNavigate('ai-planner')}
              >
                Open AI Advisor
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          <div className="meal-grid">
            {aiPicks.map((item) => (
              <div
                key={item.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--border-light)',
                  borderRadius: 14,
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span className="category-badge">{item.category}</span>
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--accent-deep)' }}>
                      {item.matchScore}% Match
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 14.5, marginTop: 7 }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                    {item.restaurant_name}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong className="font-display" style={{ fontSize: 17 }}>
                    {formatINR(item.price)}
                  </strong>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      onAddToCart(item, {
                        id: item.restaurant_id,
                        name: item.restaurant_name,
                      })
                    }
                  >
                    <Plus size={13} />
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="dashboard-split">
        {/* Recent Food Orders & Activity */}
        <section className="card" aria-label="Recent food orders and expenses">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Food Orders & Activity</h2>
              <p className="card-subtitle">
                Automatically recorded when you confirm restaurant orders ({orders.length} total orders)
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onNavigate('restaurants')}
              >
                <Store size={15} />
                Order Food
              </button>
            </div>
          </div>

          <ExpenseList
            expenses={monthExpenses}
            onEdit={onEditExpense}
            onDelete={onDeleteExpense}
            showFilters={false}
            limit={6}
            emptyTitle="No meals ordered this month yet"
            emptyText="Explore affordable campus restaurants or meals under ₹100 to place your first order."
            onQuickAdd={() => onNavigate('restaurants')}
            quickAddLabel="Browse Restaurants"
          />

          {monthExpenses.length > 6 && (
            <div style={{ marginTop: 14, textAlign: 'right' }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onNavigate('orders')}
              >
                View Order History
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
                    ? '#991B1B'
                    : trackStatus === 'tight' || trackStatus === 'ahead'
                    ? '#92400E'
                    : 'var(--accent-deep)',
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
                <div style={{ fontSize: 12, opacity: 0.88, marginTop: 4 }}>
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
