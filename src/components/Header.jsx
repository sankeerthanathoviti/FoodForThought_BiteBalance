import React from 'react';
import { Calendar, User } from 'lucide-react';

export default function Header({ studentName, onOpenSettings }) {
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
        <p className="header-subtitle">Let&apos;s keep your food spending balanced.</p>
      </div>

      <div className="header-right">
        <div className="month-pill" title="Active budget period">
          <Calendar size={15} color="var(--accent-sage-deep)" />
          <span>{currentMonthYear}</span>
        </div>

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
