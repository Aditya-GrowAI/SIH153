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
  Sliders,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Overview', badge: 'LIVE' },
  { to: '/network', icon: Network, label: 'Live Network', badge: '7 hosts' },
  { to: '/forecast', icon: TrendingUp, label: 'Attack Forecast', badge: '82%' },
  { to: '/timeline', icon: Clock, label: 'Attack Timeline' },
  { to: '/graph', icon: GitBranch, label: 'Network Graph' },
  { to: '/explainability', icon: Brain, label: 'Explainability' },
  { to: '/mitre', icon: Shield, label: 'MITRE ATT&CK' },
  { to: '/models', icon: BarChart3, label: 'Model Evaluation' },
  { to: '/datasets', icon: Database, label: 'Dataset Explorer' },
  { to: '/system', icon: Activity, label: 'System Health' },
  { to: '/settings', icon: Sliders, label: 'Settings' },
];

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  return (
    <nav
      className="flex flex-col shrink-0 h-full select-none transition-[width] duration-200 relative border-r z-10"
      style={{
        width: collapsed ? 56 : 210,
        background: 'var(--color-slate-surface)',
        borderColor: 'var(--color-slate-border)',
      }}
    >
      {/* Navigation Links */}
      <div className="flex-1 py-2.5 flex flex-col gap-1 overflow-y-auto overflow-x-hidden px-1.5">
        {!collapsed && (
          <div className="px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase" style={{ color: 'var(--color-text-muted)' }}>
            COMMAND CENTER
          </div>
        )}
        {navItems.map(({ to, icon: Icon, label, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            title={collapsed ? label : undefined}
            className="group flex items-center justify-between rounded-md transition-all duration-150 relative"
            style={({ isActive }) => ({
              padding: collapsed ? '8px 11px' : '8px 10px',
              color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
              background: isActive ? 'var(--color-slate-raised)' : 'transparent',
              border: isActive ? '1px solid var(--color-slate-border)' : '1px solid transparent',
              boxShadow: isActive ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
            })}
          >
            {({ isActive }) => (
              <>
                <div className="flex items-center gap-2.5 min-w-0">
                  {/* Glowing active notch indicator */}
                  {isActive && (
                    <span
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] rounded-r transition-all"
                      style={{
                        height: 18,
                        background: 'var(--color-now-accent)',
                        boxShadow: '0 0 8px var(--color-now-accent)',
                      }}
                    />
                  )}
                  <Icon
                    size={17}
                    className="shrink-0 transition-colors"
                    style={{
                      color: isActive ? 'var(--color-now-accent)' : 'inherit',
                    }}
                  />
                  {!collapsed && (
                    <span className="text-[12.5px] font-medium tracking-tight truncate">
                      {label}
                    </span>
                  )}
                </div>

                {!collapsed && badge && (
                  <span
                    className="text-[9px] font-mono px-1.5 py-0.5 rounded text-[10px]"
                    style={{
                      background: isActive ? 'rgba(0, 242, 254, 0.15)' : 'var(--color-slate-base)',
                      color: isActive ? 'var(--color-now-accent)' : 'var(--color-text-muted)',
                      border: '1px solid var(--color-slate-border)',
                    }}
                  >
                    {badge}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>

      {/* Collapse / Expand toggle button at the bottom */}
      <div
        className="p-2 border-t flex items-center justify-between"
        style={{ borderColor: 'var(--color-slate-border)' }}
      >
        {!collapsed && (
          <span className="text-[11px] font-mono pl-2" style={{ color: 'var(--color-text-muted)' }}>
            Sidebar Mode
          </span>
        )}
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-center gap-2 py-1.5 rounded-md hover:opacity-80 transition-all border text-[12px] font-medium"
          style={{
            color: 'var(--color-text-secondary)',
            background: 'var(--color-slate-raised)',
            borderColor: 'var(--color-slate-border)',
          }}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen size={16} /> : (
            <>
              <PanelLeftClose size={15} />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </nav>
  );
}
