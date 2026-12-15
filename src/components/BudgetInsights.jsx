import React, { useMemo } from 'react';
import {
  Flame,
  UtensilsCrossed,
  TrendingUp,
  Percent,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import { buildBudgetInsights, formatINR, formatDateShort } from '../utils/budgetUtils';

export default function BudgetInsights({ metrics, onNavigate }) {
  const insights = useMemo(() => buildBudgetInsights(metrics), [metrics]);

  const {
    highestDay,
    topCategory,
    avgDailySpend,
    remainingPercent,
    projectedMonthSpend,
    likelyToExceed,
    recommendations,
  } = insights;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="insight-stat-grid" aria-label="Key budget insights">
        <div className="summary-card">
          <div className="summary-card-top">
            <span className="summary-label">Highest Spending Day</span>
            <div className="summary-icon">
              <Flame size={18} />
            </div>
          </div>
          <div className="summary-value">
            {highestDay ? formatINR(highestDay.amount) : '—'}
          </div>
          <div className="summary-meta">
            {highestDay ? formatDateShort(highestDay.date) : 'No expenses logged yet'}
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card-top">
            <span className="summary-label">Most Expensive Category</span>
            <div className="summary-icon">
              <UtensilsCrossed size={18} />
            </div>
          </div>
          <div className="summary-value">
            {topCategory ? topCategory.category : '—'}
          </div>
          <div className="summary-meta">
            {topCategory
              ? `${formatINR(topCategory.amount)} (${topCategory.share}% of spend)`
              : 'Log meals to see breakdown'}
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card-top">
            <span className="summary-label">Average Daily Spend</span>
            <div className="summary-icon">
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="summary-value">{formatINR(avgDailySpend)}</div>
          <div className="summary-meta">
            Across {metrics.daysElapsed} elapsed day{metrics.daysElapsed === 1 ? '' : 's'}
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card-top">
            <span className="summary-label">Budget Remaining</span>
            <div className="summary-icon">
              <Percent size={18} />
            </div>
          </div>
          <div className="summary-value">{remainingPercent.toFixed(1)}%</div>
          <div className="summary-meta">
            {formatINR(Math.max(0, metrics.remainingBalance))} left of{' '}
            {formatINR(metrics.monthlyBudget)}
          </div>
        </div>
      </section>

      {/* Budget Forecast Card */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">End-of-Month Budget Forecast</h2>
            <p className="card-subtitle">
              Projection based on your average daily food spend this month
            </p>
          </div>
        </div>

        <div
          className={`alert-card ${likelyToExceed ? 'warning' : 'info'}`}
          style={{ marginBottom: 0 }}
        >
          <div className="alert-icon">
            {likelyToExceed ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
          </div>
          <div>
            <div className="alert-title">
              {likelyToExceed
                ? 'Likely to Exceed Monthly Food Budget'
                : 'On Track to Finish Within Budget'}
            </div>
            <div className="alert-message">
              {metrics.monthlyBudget <= 0 ? (
                'Set your monthly food budget in My Food Wallet to enable spending projections.'
              ) : likelyToExceed ? (
                <>
                  At your current pace of <strong>{formatINR(avgDailySpend)}/day</strong>, your
                  month-end total is projected to reach{' '}
                  <strong>{formatINR(projectedMonthSpend)}</strong>, which exceeds your{' '}
                  <strong>{formatINR(metrics.monthlyBudget)}</strong> budget by{' '}
                  <strong>{formatINR(projectedMonthSpend - metrics.monthlyBudget)}</strong>.
                </>
              ) : (
                <>
                  At <strong>{formatINR(avgDailySpend)}/day</strong>, your projected month-end
                  total is <strong>{formatINR(projectedMonthSpend)}</strong>—leaving an estimated{' '}
                  <strong>{formatINR(metrics.monthlyBudget - projectedMonthSpend)}</strong> saved.
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Student Spending Recommendations */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Smart Student Recommendations</h2>
            <p className="card-subtitle">
              Practical habits tailored to your recent food expenses
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('wallet')}
          >
            Adjust Budget
          </button>
        </div>

        <div className="recommendation-list">
          {recommendations.map((rec, index) => (
            <div key={index} className="recommendation-item">
              <div className="recommendation-bullet">
                <Lightbulb size={16} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14.5, color: 'var(--text-main)' }}>
                  {rec.title}
                </div>
                <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 3 }}>
                  {rec.detail}
                </p>
                {rec.actionPage && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: 8 }}
                    onClick={() => onNavigate(rec.actionPage)}
                  >
                    {rec.actionLabel || 'Explore'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
