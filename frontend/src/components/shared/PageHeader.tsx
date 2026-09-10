import { useState } from 'react';
import { RefreshCw, Download } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle: string;
  icon?: React.ElementType;
  badge?: string;
  showTimeFilter?: boolean;
  onRefresh?: () => void;
  onExport?: () => void;
  children?: React.ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  icon: Icon,
  badge,
  showTimeFilter = true,
  onRefresh,
  onExport,
  children,
}: PageHeaderProps) {
  const [timeRange, setTimeRange] = useState('1h');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    if (onRefresh) onRefresh();
    setTimeout(() => setIsRefreshing(false), 600);
  };

  const ranges = [
    { label: '15m', value: '15m' },
    { label: '1h', value: '1h' },
    { label: '6h', value: '6h' },
    { label: '24h', value: '24h' },
    { label: 'Live', value: 'live' },
  ];

  return (
    <div
      className="glass-panel rounded-lg p-4 mb-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all duration-200"
      style={{
        background: 'var(--color-slate-surface)',
        borderColor: 'var(--color-slate-border)',
      }}
    >
      {/* Title & Subtitle */}
      <div className="flex items-start gap-3">
        {Icon && (
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{
              background: 'linear-gradient(135deg, rgba(0, 242, 254, 0.15), rgba(168, 85, 247, 0.15))',
              border: '1px solid var(--color-slate-border)',
            }}
          >
            <Icon size={20} style={{ color: 'var(--color-now-accent)' }} />
          </div>
        )}

        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h1
              className="text-[18px] md:text-[20px] font-bold tracking-tight"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {title}
            </h1>
            {badge && (
              <span
                className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded uppercase"
                style={{
                  background: 'rgba(0, 242, 254, 0.12)',
                  color: 'var(--color-now-accent)',
                  border: '1px solid rgba(0, 242, 254, 0.25)',
                }}
              >
                {badge}
              </span>
            )}
          </div>
          <p
            className="text-[12.5px] mt-0.5 font-medium"
            style={{ color: 'var(--color-text-muted)' }}
          >
            {subtitle}
          </p>
        </div>
      </div>

      {/* Controls & Quick Actions */}
      <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-between md:justify-end">
        {children}

        {showTimeFilter && (
          <div
            className="flex items-center p-0.5 rounded-md border text-[11px] font-medium"
            style={{
              background: 'var(--color-slate-base)',
              borderColor: 'var(--color-slate-border)',
            }}
          >
            {ranges.map((r) => (
              <button
                key={r.value}
                onClick={() => setTimeRange(r.value)}
                className="px-2.5 py-1 rounded transition-all duration-150 flex items-center gap-1"
                style={{
                  color: timeRange === r.value ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                  background: timeRange === r.value ? 'var(--color-slate-raised)' : 'transparent',
                  boxShadow: timeRange === r.value ? '0 1px 3px rgba(0,0,0,0.2)' : 'none',
                }}
              >
                {r.value === 'live' && (
                  <span className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: 'var(--color-success)' }} />
                )}
                {r.label}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-1.5">
          {onExport && (
            <button
              onClick={onExport}
              className="p-1.5 px-2.5 rounded-md text-[11.5px] font-medium flex items-center gap-1.5 border transition-all hover:opacity-80"
              style={{
                color: 'var(--color-text-secondary)',
                background: 'var(--color-slate-raised)',
                borderColor: 'var(--color-slate-border)',
              }}
              title="Export Report"
            >
              <Download size={13} />
              <span className="hidden sm:inline">Export</span>
            </button>
          )}

          <button
            onClick={handleRefresh}
            className="p-1.5 px-2.5 rounded-md text-[11.5px] font-medium flex items-center gap-1.5 border transition-all hover:opacity-80"
            style={{
              color: 'var(--color-text-secondary)',
              background: 'var(--color-slate-raised)',
              borderColor: 'var(--color-slate-border)',
            }}
            title="Refresh Data"
          >
            <RefreshCw size={13} className={isRefreshing ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Sync</span>
          </button>
        </div>
      </div>
    </div>
  );
}
