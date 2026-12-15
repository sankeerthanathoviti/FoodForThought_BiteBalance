import React, { useState, useEffect } from 'react';
import { PlusCircle, Save, RotateCcw } from 'lucide-react';
import { FOOD_CATEGORIES } from '../data/sampleData';
import { getTodayISO, formatINR } from '../utils/budgetUtils';
import ExpenseList from './ExpenseList';

export function ExpenseForm({
  initialExpense = null,
  onSubmit,
  onCancel,
  submitLabel = 'Add Expense',
}) {
  const isOrderBacked = initialExpense?.source === 'order';
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Lunch');
  const [date, setDate] = useState(getTodayISO());
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialExpense) {
      setName(initialExpense.name || '');
      setAmount(String(initialExpense.amount ?? ''));
      setCategory(initialExpense.category || 'Lunch');
      setDate(initialExpense.date || getTodayISO());
      setNotes(initialExpense.notes || '');
      setErrors({});
    } else {
      setName('');
      setAmount('');
      setCategory('Lunch');
      setDate(getTodayISO());
      setNotes('');
      setErrors({});
    }
  }, [initialExpense]);

  const validate = () => {
    const nextErrors = {};
    if (!name.trim()) {
      nextErrors.name = 'Please enter a meal or restaurant name.';
    }
    const parsedAmount = Number(amount);
    if (!amount || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      nextErrors.amount = 'Enter a valid amount greater than ₹0.';
    } else if (parsedAmount > 100000) {
      nextErrors.amount = 'Amount seems unusually high for a single meal (max ₹1,00,000).';
    }
    if (!date) {
      nextErrors.date = 'Please select an expense date.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      id: initialExpense?.id,
      name: name.trim(),
      amount: Math.round(Number(amount)),
      category,
      date,
      notes: notes.trim(),
    });

    if (!initialExpense) {
      setName('');
      setAmount('');
      setNotes('');
      setDate(getTodayISO());
      setErrors({});
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-field full">
          <label className="form-label" htmlFor="expense-name">
            Expense / Restaurant Name *
          </label>
          <input
            id="expense-name"
            type="text"
            className="input"
            placeholder="e.g., Campus Canteen Dosa, Mess Thali, Chai & Samosa"
            value={name}
            disabled={isOrderBacked}
            onChange={(e) => setName(e.target.value)}
          />
          {errors.name && <span className="form-error">{errors.name}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="expense-amount">
            Amount (₹) *
          </label>
          <input
            id="expense-amount"
            type="number"
            min="1"
            step="1"
            className="input"
            placeholder="e.g., 140"
            value={amount}
            disabled={isOrderBacked}
            onChange={(e) => setAmount(e.target.value)}
          />
          {errors.amount && <span className="form-error">{errors.amount}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="expense-date">
            Date of Expense *
          </label>
          <input
            id="expense-date"
            type="date"
            className="input"
            value={date}
            disabled={isOrderBacked}
            onChange={(e) => setDate(e.target.value)}
          />
          {errors.date && <span className="form-error">{errors.date}</span>}
        </div>

        <div className="form-field full">
          <span className="form-label">Food Category</span>
          <div className="chip-group" role="radiogroup" aria-label="Food category">
            {FOOD_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="form-field full">
          <label className="form-label" htmlFor="expense-notes">
            Optional Notes
          </label>
          <textarea
            id="expense-notes"
            className="textarea"
            placeholder="e.g., Shared with friends, post-lab lunch, late night snack..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
        <button type="submit" className="btn btn-primary">
          {initialExpense ? <Save size={16} /> : <PlusCircle size={16} />}
          {submitLabel}
        </button>

        {onCancel ? (
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setName('');
              setAmount('');
              setCategory('Lunch');
              setDate(getTodayISO());
              setNotes('');
              setErrors({});
            }}
          >
            <RotateCcw size={15} />
            Reset
          </button>
        )}
      </div>
    </form>
  );
}

export default function AddExpense({
  expenses,
  metrics,
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
}) {
  return (
    <div className="dashboard-split">
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Log a Food Expense</h2>
            <p className="card-subtitle">
              Your remaining balance ({formatINR(metrics.remainingBalance)}) updates automatically.
            </p>
          </div>
        </div>

        <ExpenseForm onSubmit={onAddExpense} submitLabel="Add Expense" />
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">All Recorded Expenses</h2>
            <p className="card-subtitle">
              {expenses.length} total transaction{expenses.length === 1 ? '' : 's'} stored locally
            </p>
          </div>
        </div>

        <ExpenseList
          expenses={expenses}
          onEdit={onEditExpense}
          onDelete={onDeleteExpense}
          showFilters={true}
        />
      </div>
    </div>
  );
}
