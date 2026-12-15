import React, { useState, useEffect } from 'react';
import { Download, CheckCircle2, Bell, LogOut, Wallet, Utensils } from 'lucide-react';
import BudgetSetup from './BudgetSetup';

export default function Settings({
  user,
  budgetSettings,
  expenses,
  orders,
  onUpdateSettings,
  onSaveBudget,
  onLogout,
}) {
  const [nameInput, setNameInput] = useState(budgetSettings.studentName || 'Student');
  const [foodPreference, setFoodPreference] = useState(user?.foodPreference || 'All');
  const [savedMsg, setSavedMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNameInput(budgetSettings.studentName || 'Student');
    setFoodPreference(user?.foodPreference || 'All');
  }, [budgetSettings.studentName, user?.foodPreference]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdateSettings({
        fullName: nameInput.trim() || 'Student',
        foodPreference,
      });
      setSavedMsg('Profile & meal preferences saved.');
      setTimeout(() => setSavedMsg(''), 2500);
    } finally {
      setSaving(false);
    }
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Name', 'Category', 'Amount (INR)', 'Date', 'Source', 'Notes'];
    const rows = expenses.map((e) => [
      e.id,
      `"${String(e.name || '').replace(/"/g, '""')}"`,
      e.category,
      e.amount,
      e.date,
      e.source || 'order',
      `"${String(e.notes || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bitebalance-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="two-col-grid">
        {/* Profile & Alerts */}
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Student Profile & Preferences</h2>
              <p className="card-subtitle">
                Signed in as <strong>{user?.email}</strong>
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-field">
              <label className="form-label" htmlFor="student-name-input">
                Full Name
              </label>
              <input
                id="student-name-input"
                type="text"
                className="input"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Student"
              />
            </div>

            <div className="form-field">
              <span className="form-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Utensils size={14} color="var(--accent-deep)" />
                Dietary Preference (for AI Picks)
              </span>
              <div className="chip-group">
                {['All', 'Veg', 'Non-Veg'].map((pref) => (
                  <button
                    key={pref}
                    type="button"
                    className={`chip ${foodPreference === pref ? 'active' : ''}`}
                    onClick={() => setFoodPreference(pref)}
                  >
                    {pref}
                  </button>
                ))}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 14px',
                borderRadius: 12,
                backgroundColor: 'var(--bg-main)',
                border: '1px solid var(--border-light)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Bell size={17} color="var(--accent-deep)" />
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>Automatic Budget Alerts</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    Show subtle reminders at 70%, 90%, and 100% usage
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={budgetSettings.alertsEnabled}
                onChange={(e) => onUpdateSettings({ alertsEnabled: e.target.checked })}
                aria-label="Toggle automatic budget alerts"
                style={{ width: 18, height: 18, accentColor: 'var(--accent-primary)', cursor: 'pointer' }}
              />
            </div>

            {savedMsg && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent-deep)', fontSize: 13.5, fontWeight: 600 }}>
                <CheckCircle2 size={16} />
                <span>{savedMsg}</span>
              </div>
            )}

            <div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Preferences'}
              </button>
            </div>
          </form>
        </section>

        {/* Account & Data Export */}
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Account & Data Export</h2>
              <p className="card-subtitle">
                Your wallet, {orders.length} orders, and {expenses.length} transactions are persisted securely in the database.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ justifyContent: 'flex-start' }}
              onClick={handleExportCSV}
              disabled={expenses.length === 0}
            >
              <Download size={16} />
              Export Transactions as CSV ({expenses.length} entries)
            </button>

            <button
              type="button"
              className="btn btn-danger-ghost"
              style={{ justifyContent: 'flex-start' }}
              onClick={onLogout}
            >
              <LogOut size={16} />
              Log Out of BiteBalance
            </button>
          </div>
        </section>
      </div>

      {/* Edit Monthly Food Budget Directly from Settings */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Wallet size={18} color="var(--accent-primary)" />
              Edit Monthly Pocket Money & Food Budget
            </h2>
            <p className="card-subtitle">
              Update your monthly food allocation anytime. Remaining balance and daily limits recalculate automatically.
            </p>
          </div>
        </div>

        <BudgetSetup
          pocketMoney={budgetSettings.pocketMoney}
          monthlyBudget={budgetSettings.monthlyBudget}
          onSave={onSaveBudget}
        />
      </section>
    </div>
  );
}
