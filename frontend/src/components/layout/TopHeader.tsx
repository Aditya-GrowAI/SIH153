import { Bell, User, Clock } from 'lucide-react';
import { StatusChip } from '../shared/StatusChip';
import { useDemo } from '../../context/DemoContext';

interface TopHeaderProps {
  isDemo: boolean;
  lastUpdated?: string;
  onAlertsClick?: () => void;
}

export function TopHeader({ isDemo, lastUpdated, onAlertsClick }: TopHeaderProps) {
  const { demoState } = useDemo();
  const now = lastUpdated || new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <header
      className="flex items-center justify-between px-4 h-11 shrink-0 select-none"
      style={{
        background: 'var(--color-slate-surface)',
        borderBottom: '1px solid var(--color-slate-border)',
      }}
    >
      {/* Left — Branding */}
      <div className="flex items-center gap-3">
        {/* Shield-node logo mark */}
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2L4 6v5c0 5.25 3.4 10.15 8 11.4 4.6-1.25 8-6.15 8-11.4V6l-8-4z"
            stroke="var(--color-text-primary)"
            strokeWidth="1.5"
            fill="none"
          />
          {/* Network nodes inside shield */}
          <circle cx="12" cy="9" r="1.5" fill="var(--color-text-primary)" />
          <circle cx="9" cy="14" r="1.2" fill="var(--color-text-muted)" />
          <circle cx="15" cy="14" r="1.2" fill="var(--color-text-muted)" />
          <line x1="12" y1="10.5" x2="9" y2="12.8" stroke="var(--color-text-muted)" strokeWidth="0.8" />
          <line x1="12" y1="10.5" x2="15" y2="12.8" stroke="var(--color-text-muted)" strokeWidth="0.8" />
          <line x1="9" y1="14" x2="15" y2="14" stroke="var(--color-slate-border)" strokeWidth="0.6" />
        </svg>
        <div className="flex items-baseline gap-2">
          <span className="text-[15px] font-semibold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
            AEGIS
          </span>
          <span className="text-[11px] font-normal hidden sm:inline" style={{ color: 'var(--color-text-muted)' }}>
            Predictive Cyber Defence
          </span>
        </div>
      </div>

      {/* Center — Status indicators */}
      <div className="flex items-center gap-3">
        <StatusChip label={isDemo ? 'Demo' : 'Live'} variant={isDemo ? 'demo' : 'live'} />
        <StatusChip label="Online" variant="online" />
        <span
          className="text-[11px] hidden md:flex items-center gap-1"
          style={{ color: 'var(--color-text-muted)' }}
        >
          Temporal-Graph World Model
        </span>
      </div>

      {/* Right — Time, notifications, profile */}
      <div className="flex items-center gap-3">
        <span
          className="text-tabular text-[11px] hidden sm:flex items-center gap-1"
          style={{ color: 'var(--color-text-muted)' }}
        >
          <Clock size={12} />
          {now}
        </span>
        <button
          onClick={onAlertsClick}
          className="p-1 rounded transition-colors relative"
          style={{ color: 'var(--color-text-muted)' }}
          aria-label="Notifications"
        >
          <Bell size={16} />
          {demoState.alerts.length > 0 && (
            <span className="absolute top-0 right-0.5 w-2 h-2 rounded-full" style={{ background: 'var(--color-now-accent)' }} />
          )}
        </button>
        <button
          className="w-6 h-6 rounded-full flex items-center justify-center"
          style={{
            background: 'var(--color-slate-raised)',
            border: '1px solid var(--color-slate-border)',
            color: 'var(--color-text-muted)',
          }}
          aria-label="User profile"
        >
          <User size={13} />
        </button>
      </div>
    </header>
  );
}
