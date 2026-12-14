import React, { useState } from 'react';
import { Download, RotateCcw, Trash2, CheckCircle2, Bell } from 'lucide-react';

export default function Settings({
  budgetSettings,
  expenses,
  onUpdateSettings,
  onResetSampleData,
  onClearAllExpenses,
}) {
  const [nameInput, setNameInput] = useState(budgetSettings.studentName || 'Student');
  const [savedMsg, setSavedMsg] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    onUpdateSettings({
      studentName: nameInput.trim() || 'Student',
    });
    setSavedMsg('Profile preferences saved.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Name', 'Category', 'Amount (INR)', 'Date', 'Notes'];
    const rows = expenses.map((e) => [
      e.id,
      `"${String(e.name || '').replace(/"/g, '""')}"`,
      e.category,
      e.amount,
      e.date,
      `"${String(e.notes || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bitebalance-expenses-${new Date().toISOString().slice(0, 10)}.csv`;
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
              <h2 className="card-title">Student Profile & Alerts</h2>
              <p className="card-subtitle">Personalize your greeting and budget notifications</p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-field">
              <label className="form-label" htmlFor="student-name-input">
                Display Name
              </label>
              <input
                id="student-name-input"
                type="text"
                className="input"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Student"
              />
              <span className="form-hint">Shown in your dashboard greeting (&ldquo;Hey, {nameInput.trim() || 'Student'}!&rdquo;).</span>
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
                <Bell size={17} color="var(--accent-sage-deep)" />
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
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent-sage-deep)', fontSize: 13.5, fontWeight: 600 }}>
                <CheckCircle2 size={16} />
                <span>{savedMsg}</span>
              </div>
            )}

            <div>
              <button type="submit" className="btn btn-primary">
                Save Preferences
              </button>
            </div>
          </form>
        </section>

        {/* Data & Storage */}
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Data & Backup</h2>
              <p className="card-subtitle">
                Your wallet & expenses are saved automatically in browser localStorage.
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
              Export Expenses as CSV ({expenses.length} entries)
            </button>

            <button
              type="button"
              className="btn btn-ghost"
              style={{ justifyContent: 'flex-start' }}
              onClick={onResetSampleData}
            >
              <RotateCcw size={16} />
              Restore Realistic Sample Data
            </button>

            {!confirmClear ? (
              <button
                type="button"
                className="btn btn-danger-ghost"
                style={{ justifyContent: 'flex-start' }}
                onClick={() => setConfirmClear(true)}
              >
                <Trash2 size={16} />
                Clear All Expense Entries
              </button>
            ) : (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 12,
                  backgroundColor: 'var(--status-danger-bg)',
                  border: '1px solid var(--status-danger-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ fontSize: 13, color: '#9c4343', fontWeight: 600 }}>
                  Remove all {expenses.length} expenses?
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-danger-ghost btn-sm"
                    onClick={() => {
                      onClearAllExpenses();
                      setConfirmClear(false);
                    }}
                  >
                    Yes, Clear All
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setConfirmClear(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
