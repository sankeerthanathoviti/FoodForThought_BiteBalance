import React from 'react';
import { AlertTriangle, AlertOctagon, BellRing } from 'lucide-react';
import { getAlertState } from '../utils/budgetUtils';

export default function BudgetAlerts({ utilizationPercent, monthlyBudget, alertsEnabled = true }) {
  if (!alertsEnabled) return null;

  const alert = getAlertState(utilizationPercent, monthlyBudget);
  if (!alert) return null;

  const Icon =
    alert.threshold >= 100
      ? AlertOctagon
      : alert.threshold >= 90
      ? AlertTriangle
      : BellRing;

  return (
    <div className={`alert-card ${alert.level}`} role="status" aria-live="polite">
      <div className="alert-icon">
        <Icon size={18} />
      </div>
      <div>
        <div className="alert-title">{alert.title}</div>
        <div className="alert-message">{alert.message}</div>
      </div>
    </div>
  );
}
