import React, { useState, useMemo } from 'react';
import {
  Coffee,
  Utensils,
  Moon,
  Cookie,
  ShoppingBag,
  Pencil,
  Trash2,
  Search,
  Check,
  X,
} from 'lucide-react';
import { FOOD_CATEGORIES } from '../data/sampleData';
import { formatINR, formatDateShort } from '../utils/budgetUtils';

const CATEGORY_ICON_MAP = {
  Breakfast: Coffee,
  Lunch: Utensils,
  Dinner: Moon,
  Snacks: Cookie,
  Other: ShoppingBag,
};

export default function ExpenseList({
  expenses,
  onEdit,
  onDelete,
  showFilters = true,
  limit = null,
  emptyTitle = 'No food expenses recorded yet',
  emptyText = 'Add your first meal or snack to start tracking your food balance.',
  onQuickAdd = null,
  quickAddLabel = 'Add First Expense',
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const filteredExpenses = useMemo(() => {
    const sorted = [...expenses].sort((a, b) => {
      const dateCmp = (b.date || '').localeCompare(a.date || '');
      if (dateCmp !== 0) return dateCmp;
      return String(b.id).localeCompare(String(a.id));
    });

    const filtered = sorted.filter((item) => {
      const matchesCat = categoryFilter === 'All' || item.category === categoryFilter;
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.notes && item.notes.toLowerCase().includes(q)) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    return limit ? filtered.slice(0, limit) : filtered;
  }, [expenses, searchTerm, categoryFilter, limit]);

  return (
    <div>
      {showFilters && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)',
              }}
            />
            <input
              type="text"
              className="input"
              style={{ paddingLeft: 36 }}
              placeholder="Search restaurant, dish, or notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="chip-group" role="group" aria-label="Filter by food category">
            {['All', ...FOOD_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip ${categoryFilter === cat ? 'active' : ''}`}
                onClick={() => setCategoryFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {filteredExpenses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Utensils size={20} />
          </div>
          <div className="empty-state-title">{emptyTitle}</div>
          <p className="empty-state-text">
            {searchTerm || categoryFilter !== 'All'
              ? 'No expenses match your current filter. Try clearing the search or category.'
              : emptyText}
          </p>
          {onQuickAdd && !searchTerm && categoryFilter === 'All' && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ marginTop: 14 }}
              onClick={onQuickAdd}
            >
              {quickAddLabel}
            </button>
          )}
        </div>
      ) : (
        <div className="expense-list">
          {filteredExpenses.map((item) => {
            const Icon = CATEGORY_ICON_MAP[item.category] || ShoppingBag;
            const isConfirming = confirmDeleteId === item.id;

            return (
              <div key={item.id} className="expense-row">
                <div className="expense-left">
                  <div className="expense-cat-icon" title={item.category}>
                    <Icon size={18} />
                  </div>
                  <div className="expense-info">
                    <div className="expense-name">{item.name}</div>
                    <div className="expense-meta">
                      <span className="category-badge">{item.category}</span>
                      {item.source === 'order' && (
                        <span
                          className="category-badge"
                          style={{
                            backgroundColor: 'var(--accent-secondary)',
                            color: 'var(--accent-deep)',
                            borderColor: 'var(--status-success-border)',
                          }}
                        >
                          Order
                        </span>
                      )}
                      <span>{formatDateShort(item.date)}</span>
                    </div>
                    {item.notes && <div className="expense-note">{item.notes}</div>}
                  </div>
                </div>

                <div className="expense-right">
                  <div className="expense-amount">{formatINR(item.amount)}</div>
                  <div className="expense-actions">
                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-sm"
                          onClick={() => {
                            onDelete(item.id);
                            setConfirmDeleteId(null);
                          }}
                          title="Confirm delete"
                        >
                          <Check size={14} />
                          Delete
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => setConfirmDeleteId(null)}
                          title="Cancel delete"
                          aria-label="Cancel delete"
                        >
                          <X size={15} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => onEdit(item)}
                          title="Edit category or notes"
                          aria-label={`Edit ${item.name}`}
                        >
                          <Pencil size={15} />
                        </button>
                        {item.source !== 'order' && (
                          <button
                            type="button"
                            className="icon-btn danger"
                            onClick={() => setConfirmDeleteId(item.id)}
                            title="Delete manual expense"
                            aria-label={`Delete ${item.name}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
