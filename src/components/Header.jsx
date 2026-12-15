import React from 'react';
import { Calendar, User, ShoppingBag } from 'lucide-react';

export default function Header({ studentName, cartCount, onOpenCart, onOpenSettings }) {
  const now = new Date();
  const currentMonthYear = now.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const displayName = studentName && studentName.trim() ? studentName.trim() : 'Student';

  return (
    <header className="dashboard-header">
      <div>
        <h1 className="header-greeting">Hey, {displayName}! 👋</h1>
        <p className="header-subtitle">Eat smart, order within budget, and stay balanced all month.</p>
      </div>

      <div className="header-right">
        <div className="month-pill" title="Active budget period">
          <Calendar size={15} color="var(--accent-deep)" />
          <span>{currentMonthYear}</span>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          style={{ padding: '8px 14px', borderRadius: 999 }}
          onClick={onOpenCart}
          aria-label="Open food order cart"
        >
          <ShoppingBag size={15} />
          <span>Cart{cartCount > 0 ? ` (${cartCount})` : ''}</span>
        </button>

        <button
          type="button"
          className="profile-btn"
          onClick={onOpenSettings}
          title="Student profile & settings"
          aria-label="Open settings"
        >
          <User size={18} />
        </button>
      </div>
    </header>
  );
}
