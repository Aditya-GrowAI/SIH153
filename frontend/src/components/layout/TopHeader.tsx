import { Bell, User, Clock, Sun, Moon, PanelLeft, Cpu, Radio, Shield } from 'lucide-react';
import { StatusChip } from '../shared/StatusChip';
import { useDemo } from '../../context/DemoContext';
import { useTheme } from '../../context/ThemeContext';

interface TopHeaderProps {
  isDemo: boolean;
  lastUpdated?: string;
  onAlertsClick?: () => void;
  sidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
}

export function TopHeader({
  isDemo,
  lastUpdated,
  onAlertsClick,
  sidebarCollapsed,
  onToggleSidebar,
}: TopHeaderProps) {
  const { demoState } = useDemo();
  const { theme, toggleTheme } = useTheme();
  const now = lastUpdated || new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <header
      className="flex items-center justify-between px-3.5 h-12 shrink-0 select-none transition-colors duration-200"
      style={{
        background: 'var(--header-bg)',
        borderBottom: '1px solid var(--color-slate-border)',
        backdropFilter: 'blur(10px)',
      }}
    >
      {/* Left — Toggle + Branding */}
      <div className="flex items-center gap-2.5">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="p-1.5 rounded-md transition-all duration-150 flex items-center justify-center hover:opacity-80"
            style={{
              color: 'var(--color-text-secondary)',
              background: 'var(--color-slate-raised)',
              border: '1px solid var(--color-slate-border)',
            }}
            title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            aria-label="Toggle Sidebar"
          >
            <PanelLeft size={16} />
          </button>
        )}

        <div className="flex items-center gap-2.5">
          {/* Futuristic Hexagon/Shield Logo */}
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center shadow-sm relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, rgba(0, 242, 254, 0.2), rgba(16, 185, 129, 0.2))',
              border: '1px solid var(--color-now-accent)',
            }}
          >
            <Shield size={16} style={{ color: 'var(--color-now-accent)' }} />
          </div>

          <div className="flex flex-col">
            <div className="flex items-baseline gap-1.5">
              <span
                className="text-[14px] font-bold tracking-wider"
                style={{
                  color: 'var(--color-text-primary)',
                  letterSpacing: '0.05em',
                }}
              >
                NETSENTINEL <span style={{ color: 'var(--color-now-accent)' }}>AI</span>
              </span>
              <span
                className="text-[9px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded"
                style={{
                  background: 'rgba(0, 242, 254, 0.12)',
                  color: 'var(--color-now-accent)',
                  border: '1px solid rgba(0, 242, 254, 0.25)',
                }}
              >
                PRO
              </span>
            </div>
            <span
              className="text-[10px] tracking-wide -mt-0.5 font-medium hidden sm:inline"
              style={{ color: 'var(--color-text-muted)' }}
            >
              PREDICTIVE CYBER DEFENCE
            </span>
          </div>
        </div>
      </div>

      {/* Center — Telemetry & Status pills */}
      <div className="hidden lg:flex items-center gap-2.5">
        <div
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border"
          style={{
            background: 'var(--color-slate-surface)',
            borderColor: 'var(--color-slate-border)',
            color: 'var(--color-text-secondary)',
          }}
        >
          <span className="w-2 h-2 rounded-full pulse-dot" style={{ background: 'var(--color-success)' }} />
          <span>LIVE STREAMING</span>
        </div>

        <div
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border"
          style={{
            background: 'var(--color-slate-surface)',
            borderColor: 'var(--color-slate-border)',
            color: 'var(--color-text-secondary)',
          }}
        >
          <Cpu size={12} style={{ color: 'var(--color-cyan-accent)' }} />
          <span>WORLD MODEL ONLINE</span>
        </div>

        <div
          className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-mono border"
          style={{
            background: 'var(--color-slate-raised)',
            borderColor: 'var(--color-slate-border)',
            color: 'var(--color-text-muted)',
          }}
        >
          <Radio size={11} />
          <span>TEMPORAL-GRAPH / v4.8.2</span>
        </div>
      </div>

      {/* Right — Theme Toggle, Time, Notifications, User */}
      <div className="flex items-center gap-2">
        <StatusChip label={isDemo ? 'Demo Mode' : 'Live Mode'} variant={isDemo ? 'demo' : 'live'} />

        {/* Live Clock */}
        <div
          className="text-tabular text-[11px] font-mono hidden md:flex items-center gap-1.5 px-2 py-1 rounded border"
          style={{
            color: 'var(--color-text-secondary)',
            background: 'var(--color-slate-surface)',
            borderColor: 'var(--color-slate-border)',
          }}
        >
          <Clock size={12} style={{ color: 'var(--color-text-muted)' }} />
          <span>{now}</span>
        </div>

        {/* Theme Toggle Button (Dark / Light) */}
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-md transition-all duration-150 flex items-center justify-center hover:opacity-80 border"
          style={{
            color: 'var(--color-text-primary)',
            background: 'var(--color-slate-raised)',
            borderColor: 'var(--color-slate-border)',
          }}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? (
            <Sun size={15} className="text-amber-400" />
          ) : (
            <Moon size={15} className="text-blue-600" />
          )}
        </button>

        {/* Alerts Button */}
        <button
          onClick={onAlertsClick}
          className="p-1.5 rounded-md transition-all duration-150 relative border hover:opacity-80"
          style={{
            color: 'var(--color-text-secondary)',
            background: 'var(--color-slate-surface)',
            borderColor: 'var(--color-slate-border)',
          }}
          aria-label="Notifications"
          title="Alert Notifications"
        >
          <Bell size={15} />
          {demoState.alerts.length > 0 && (
            <span
              className="absolute -top-1 -right-1 px-1 min-w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center text-white"
              style={{ background: 'var(--color-danger)' }}
            >
              {demoState.alerts.length}
            </span>
          )}
        </button>

        {/* Profile Avatar */}
        <button
          className="w-7 h-7 rounded-md flex items-center justify-center border transition-all duration-150 hover:opacity-80"
          style={{
            background: 'var(--color-slate-raised)',
            borderColor: 'var(--color-slate-border)',
            color: 'var(--color-text-secondary)',
          }}
          aria-label="User profile"
        >
          <User size={14} />
        </button>
      </div>
    </header>
  );
}
