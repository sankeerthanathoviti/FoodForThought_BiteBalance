import React from 'react';
import {
  LayoutDashboard,
  Wallet,
  PlusCircle,
  BarChart3,
  Sparkles,
  Settings,
  Leaf,
  X,
} from 'lucide-react';
import { formatINR } from '../utils/budgetUtils';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'wallet', label: 'My Food Wallet', icon: Wallet },
  { id: 'add-expense', label: 'Add Expense', icon: PlusCircle },
  { id: 'history', label: 'Spending History', icon: BarChart3 },
  { id: 'insights', label: 'Budget Insights', icon: Sparkles },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  activePage,
  onNavigate,
  remainingBalance,
  monthlyBudget,
  mobileOpen,
  onCloseMobile,
}) {
  const handleNavClick = (id) => {
    onNavigate(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="brand-mark">
              <Leaf size={20} strokeWidth={2.2} />
            </div>
            <div className="brand-text-wrap">
              <span className="brand-name">BiteBalance</span>
              <span className="brand-tagline">Eat Smart. Spend Wise.</span>
            </div>
          </div>
          {mobileOpen && (
            <button
              type="button"
              className="icon-btn"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <Icon size={18} strokeWidth={isActive ? 2.2 : 1.9} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-wallet-pill">
            <div className="sidebar-wallet-label">Food Wallet Left</div>
            <div
              className="sidebar-wallet-amount"
              style={{
                color: remainingBalance < 0 ? '#b45353' : 'var(--text-main)',
              }}
            >
              {formatINR(remainingBalance)}
            </div>
            <div className="sidebar-wallet-sub">
              of {formatINR(monthlyBudget)} monthly budget
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
