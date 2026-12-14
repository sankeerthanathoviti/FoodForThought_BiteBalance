import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { CalendarRange, BarChart3 } from 'lucide-react';
import { CATEGORY_COLORS } from '../data/sampleData';
import {
  getMonthBoundaries,
  filterExpensesByRange,
  buildAnalyticsData,
  formatINR,
} from '../utils/budgetUtils';
import ExpenseList from './ExpenseList';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid var(--border-light)',
        borderRadius: 10,
        padding: '9px 12px',
        boxShadow: 'var(--shadow-sm)',
        fontSize: 13,
      }}
    >
      <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>
        {label || payload[0].name}
      </div>
      <div style={{ color: 'var(--accent-sage-deep)', fontWeight: 700, marginTop: 2 }}>
        {formatINR(payload[0].value)}
      </div>
    </div>
  );
}

export default function SpendingHistory({ expenses, onEditExpense, onDeleteExpense }) {
  const now = new Date();
  const currentBounds = getMonthBoundaries(now.getFullYear(), now.getMonth());
  const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevBounds = getMonthBoundaries(prevMonthDate.getFullYear(), prevMonthDate.getMonth());

  const [filterMode, setFilterMode] = useState('current');
  const [customStart, setCustomStart] = useState(currentBounds.startISO);
  const [customEnd, setCustomEnd] = useState(currentBounds.endISO);

  const activeRange = useMemo(() => {
    if (filterMode === 'current') {
      return {
        start: currentBounds.startISO,
        end: currentBounds.endISO,
        label: now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
      };
    }
    if (filterMode === 'previous') {
      return {
        start: prevBounds.startISO,
        end: prevBounds.endISO,
        label: prevMonthDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
      };
    }
    return {
      start: customStart,
      end: customEnd,
      label: `${customStart || 'Start'} to ${customEnd || 'End'}`,
    };
  }, [filterMode, customStart, customEnd, currentBounds.startISO, currentBounds.endISO, prevBounds.startISO, prevBounds.endISO]);

  const invalidCustomRange =
    filterMode === 'custom' && customStart && customEnd && customStart > customEnd;

  const filteredExpenses = useMemo(() => {
    if (invalidCustomRange) return [];
    return filterExpensesByRange(expenses, activeRange.start, activeRange.end);
  }, [expenses, activeRange.start, activeRange.end, invalidCustomRange]);

  const analytics = useMemo(() => buildAnalyticsData(filteredExpenses), [filteredExpenses]);
  const nonZeroCategories = analytics.categoryBreakdown.filter((c) => c.value > 0);
  const avgMeal =
    filteredExpenses.length > 0 ? analytics.totalAmount / filteredExpenses.length : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Filter Toolbar */}
      <section className="card">
        <div className="filter-bar">
          <div>
            <h2 className="card-title">Monthly Spending History</h2>
            <p className="card-subtitle">
              Showing analytics for <strong>{activeRange.label}</strong>
            </p>
          </div>

          <div className="chip-group" role="group" aria-label="Date range filter">
            <button
              type="button"
              className={`chip ${filterMode === 'current' ? 'active' : ''}`}
              onClick={() => setFilterMode('current')}
            >
              Current Month
            </button>
            <button
              type="button"
              className={`chip ${filterMode === 'previous' ? 'active' : ''}`}
              onClick={() => setFilterMode('previous')}
            >
              Previous Month
            </button>
            <button
              type="button"
              className={`chip ${filterMode === 'custom' ? 'active' : ''}`}
              onClick={() => setFilterMode('custom')}
            >
              Custom Range
            </button>
          </div>
        </div>

        {filterMode === 'custom' && (
          <div className="date-range-inputs" style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border-light)' }}>
            <CalendarRange size={17} color="var(--text-secondary)" />
            <label style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>
              From
            </label>
            <input
              type="date"
              className="input"
              style={{ width: 'auto' }}
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
            />
            <label style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>
              To
            </label>
            <input
              type="date"
              className="input"
              style={{ width: 'auto' }}
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
            />
            {invalidCustomRange && (
              <span className="form-error">Start date must be before or equal to end date.</span>
            )}
          </div>
        )}
      </section>

      {/* Overview KPI Strip */}
      <section className="summary-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', marginBottom: 0 }}>
        <div className="summary-card">
          <div className="summary-label">Total Period Expenses</div>
          <div className="summary-value">{formatINR(analytics.totalAmount)}</div>
          <div className="summary-meta">{activeRange.label}</div>
        </div>

        <div className="summary-card">
          <div className="summary-label">Logged Meals & Items</div>
          <div className="summary-value">{filteredExpenses.length}</div>
          <div className="summary-meta">Across {analytics.dailySeries.length} active day(s)</div>
        </div>

        <div className="summary-card">
          <div className="summary-label">Average Cost per Entry</div>
          <div className="summary-value">{formatINR(avgMeal)}</div>
          <div className="summary-meta">Mean spend per transaction</div>
        </div>
      </section>

      {filteredExpenses.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <BarChart3 size={20} />
            </div>
            <div className="empty-state-title">No expenses in this period</div>
            <p className="empty-state-text">
              Switch to another month or log a meal to see daily, weekly, and category charts.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="analytics-grid">
            {/* Daily Spending History */}
            <section className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Daily Spending History</h3>
                  <p className="card-subtitle">Day-by-day food spend across the selected period</p>
                </div>
              </div>
              <div style={{ width: '100%', height: 260 }}>
                <ResponsiveContainer>
                  <AreaChart data={analytics.dailySeries} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="sageFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#829B82" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#829B82" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EAECE8" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: '#858B85', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#858B85', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="amount"
                      stroke="#829B82"
                      strokeWidth={2.4}
                      fill="url(#sageFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Weekly Breakdown */}
            <section className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Weekly Spending Breakdown</h3>
                  <p className="card-subtitle">Comparing spend across weeks of the month</p>
                </div>
              </div>
              <div style={{ width: '100%', height: 260 }}>
                <ResponsiveContainer>
                  <BarChart data={analytics.weeklySeries} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EAECE8" vertical={false} />
                    <XAxis dataKey="week" tick={{ fill: '#858B85', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#858B85', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="amount" fill="#829B82" radius={[8, 8, 0, 0]} maxBarSize={44} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          {/* Category-wise Spending Breakdown */}
          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Category-wise Spending Breakdown</h3>
                <p className="card-subtitle">Share of food budget across Breakfast, Lunch, Dinner, Snacks & Other</p>
              </div>
            </div>

            <div className="two-col-grid" style={{ alignItems: 'center' }}>
              <div style={{ width: '100%', height: 250 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={nonZeroCategories}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={95}
                      paddingAngle={3}
                    >
                      {nonZeroCategories.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={CATEGORY_COLORS[entry.name] || '#D5CCB9'}
                          stroke="#FFFFFF"
                          strokeWidth={2}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {analytics.categoryBreakdown.map((cat) => (
                  <div
                    key={cat.name}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      borderRadius: 12,
                      backgroundColor: 'var(--bg-main)',
                      border: '1px solid var(--border-light)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: 4,
                          backgroundColor: CATEGORY_COLORS[cat.name] || '#D5CCB9',
                          display: 'inline-block',
                        }}
                      />
                      <span style={{ fontWeight: 600, fontSize: 14 }}>{cat.name}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                        {cat.percentage}%
                      </span>
                      <strong className="font-display" style={{ fontSize: 14.5 }}>
                        {formatINR(cat.value)}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* Filtered Transactions */}
      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Transactions in Selected Period</h3>
            <p className="card-subtitle">Edit or remove any entry below</p>
          </div>
        </div>
        <ExpenseList
          expenses={filteredExpenses}
          onEdit={onEditExpense}
          onDelete={onDeleteExpense}
          showFilters={true}
        />
      </section>
    </div>
  );
}
