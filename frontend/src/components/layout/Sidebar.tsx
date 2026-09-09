import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Network,
  TrendingUp,
  Clock,
  GitBranch,
  Brain,
  Shield,
  BarChart3,
  Database,
  Activity,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Overview' },
  { to: '/network', icon: Network, label: 'Live Network' },
  { to: '/forecast', icon: TrendingUp, label: 'Attack Forecast' },
  { to: '/timeline', icon: Clock, label: 'Attack Timeline' },
  { to: '/graph', icon: GitBranch, label: 'Network Graph' },
  { to: '/explainability', icon: Brain, label: 'Explainability' },
  { to: '/mitre', icon: Shield, label: 'MITRE ATT&CK' },
  { to: '/models', icon: BarChart3, label: 'Model Evaluation' },
  { to: '/datasets', icon: Database, label: 'Dataset Explorer' },
  { to: '/system', icon: Activity, label: 'System Health' },
];

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  return (
    <nav
      className="flex flex-col shrink-0 h-full select-none transition-[width] duration-200"
      style={{
        width: collapsed ? 48 : 192,
        background: 'var(--color-slate-surface)',
        borderRight: '1px solid var(--color-slate-border)',
      }}
    >
      <div className="flex-1 py-2 flex flex-col gap-0.5 overflow-y-auto overflow-x-hidden">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className="group flex items-center gap-2.5 mx-1 rounded transition-colors relative"
            style={({ isActive }) => ({
              padding: collapsed ? '7px 10px' : '7px 12px',
              color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
              background: isActive ? 'var(--color-slate-raised)' : 'transparent',
            })}
          >
            {({ isActive }) => (
              <>
                {/* Active left indicator — a thin bar, not a full highlight */}
                {isActive && (
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] rounded-r"
                    style={{
                      height: 16,
                      background: 'var(--color-text-primary)',
                    }}
                  />
                )}
                <Icon size={16} className="shrink-0" />
                {!collapsed && (
                  <span className="text-[13px] truncate">{label}</span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="flex items-center justify-center py-2.5 transition-colors"
        style={{
          color: 'var(--color-text-muted)',
          borderTop: '1px solid var(--color-slate-border)',
        }}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
      </button>
    </nav>
  );
}
