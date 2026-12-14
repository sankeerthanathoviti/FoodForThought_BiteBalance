import React, { useState, useMemo } from 'react';
import { Menu, Leaf, X, CheckCircle2 } from 'lucide-react';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  DEFAULT_BUDGET_SETTINGS,
  createSampleExpenses,
} from './data/sampleData';
import { calculateBudgetMetrics, formatINR } from './utils/budgetUtils';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import FoodWallet from './components/FoodWallet';
import AddExpense, { ExpenseForm } from './components/AddExpense';
import SpendingHistory from './components/SpendingHistory';
import BudgetInsights from './components/BudgetInsights';
import Settings from './components/Settings';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  wallet: 'My Food Wallet',
  'add-expense': 'Add Expense',
  history: 'Spending History',
  insights: 'Budget Insights',
  settings: 'Settings',
};

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [budgetSettings, setBudgetSettings] = useLocalStorage(
    'bitebalance_budget_settings',
    DEFAULT_BUDGET_SETTINGS
  );
  const [expenses, setExpenses] = useLocalStorage('bitebalance_expenses', () =>
    createSampleExpenses()
  );

  const [editingExpense, setEditingExpense] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    window.clearTimeout(window.__bitebalanceToastTimer);
    window.__bitebalanceToastTimer = window.setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  const metrics = useMemo(
    () => calculateBudgetMetrics(expenses, budgetSettings.monthlyBudget),
    [expenses, budgetSettings.monthlyBudget]
  );

  const handleSaveBudget = ({ pocketMoney, monthlyBudget }) => {
    setBudgetSettings((prev) => ({
      ...prev,
      pocketMoney,
      monthlyBudget,
    }));
    showToast(`Food budget updated to ${formatINR(monthlyBudget)}`);
  };

  const handleUpdateSettings = (patch) => {
    setBudgetSettings((prev) => ({
      ...prev,
      ...patch,
    }));
  };

  const handleAddExpense = (expenseInput) => {
    const newEntry = {
      ...expenseInput,
      id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setExpenses((prev) => [newEntry, ...prev]);
    showToast(`Added "${newEntry.name}" (${formatINR(newEntry.amount)})`);
  };

  const handleSaveEditExpense = (updatedInput) => {
    setExpenses((prev) =>
      prev.map((item) => (item.id === updatedInput.id ? { ...item, ...updatedInput } : item))
    );
    setEditingExpense(null);
    showToast(`Updated "${updatedInput.name}"`);
  };

  const handleDeleteExpense = (expenseId) => {
    const target = expenses.find((e) => e.id === expenseId);
    setExpenses((prev) => prev.filter((item) => item.id !== expenseId));
    if (target) {
      showToast(`Deleted "${target.name}"`);
    }
  };

  const handleResetSampleData = () => {
    setBudgetSettings(DEFAULT_BUDGET_SETTINGS);
    setExpenses(createSampleExpenses());
    showToast('Restored realistic sample food budget & expenses');
  };

  const handleClearAllExpenses = () => {
    setExpenses([]);
    showToast('All expense entries cleared');
  };

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        remainingBalance={metrics.remainingBalance}
        monthlyBudget={metrics.monthlyBudget}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="main-area">
        {/* Mobile Top Bar */}
        <div className="mobile-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-mark" style={{ width: 34, height: 34 }}>
              <Leaf size={17} />
            </div>
            <div>
              <div className="brand-name" style={{ fontSize: 16 }}>
                BiteBalance
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                {PAGE_TITLES[activePage]}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={19} />
          </button>
        </div>

        <main className="content-container">
          <Header
            studentName={budgetSettings.studentName}
            onOpenSettings={() => setActivePage('settings')}
          />

          {activePage === 'dashboard' && (
            <Dashboard
              metrics={metrics}
              budgetSettings={budgetSettings}
              onNavigate={setActivePage}
              onEditExpense={setEditingExpense}
              onDeleteExpense={handleDeleteExpense}
            />
          )}

          {activePage === 'wallet' && (
            <FoodWallet
              budgetSettings={budgetSettings}
              metrics={metrics}
              onSaveBudget={handleSaveBudget}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'add-expense' && (
            <AddExpense
              expenses={expenses}
              metrics={metrics}
              onAddExpense={handleAddExpense}
              onEditExpense={setEditingExpense}
              onDeleteExpense={handleDeleteExpense}
            />
          )}

          {activePage === 'history' && (
            <SpendingHistory
              expenses={expenses}
              onEditExpense={setEditingExpense}
              onDeleteExpense={handleDeleteExpense}
            />
          )}

          {activePage === 'insights' && (
            <BudgetInsights metrics={metrics} onNavigate={setActivePage} />
          )}

          {activePage === 'settings' && (
            <Settings
              budgetSettings={budgetSettings}
              expenses={expenses}
              onUpdateSettings={handleUpdateSettings}
              onResetSampleData={handleResetSampleData}
              onClearAllExpenses={handleClearAllExpenses}
            />
          )}
        </main>
      </div>

      {/* Edit Expense Modal */}
      {editingExpense && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-expense-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingExpense(null);
          }}
        >
          <div className="modal-card">
            <div className="card-header" style={{ marginBottom: 14 }}>
              <div>
                <h2 id="edit-expense-title" className="card-title">
                  Edit Food Expense
                </h2>
                <p className="card-subtitle">
                  Update the details below and save to recalculate your budget.
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setEditingExpense(null)}
                aria-label="Close edit dialog"
              >
                <X size={17} />
              </button>
            </div>

            <ExpenseForm
              initialExpense={editingExpense}
              onSubmit={handleSaveEditExpense}
              onCancel={() => setEditingExpense(null)}
              submitLabel="Save Changes"
            />
          </div>
        </div>
      )}

      {/* Subtle Toast Banner */}
      {toastMessage && (
        <div className="toast-banner" role="status" aria-live="polite">
          <CheckCircle2 size={16} color="#B8C9B8" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
