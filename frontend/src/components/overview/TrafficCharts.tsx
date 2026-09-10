import { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { TrafficDataPoint } from '../../types';
import { Activity } from 'lucide-react';

interface TrafficChartsProps {
  data: TrafficDataPoint[];
}

type ChartMetric = 'volume' | 'connections' | 'uniqueDestinations' | 'suspicious';

const metrics: { key: ChartMetric; label: string; color: string; gradientId: string }[] = [
  { key: 'volume', label: 'Traffic Volume (KB/s)', color: '#00f2fe', gradientId: 'gradVolume' },
  { key: 'connections', label: 'Active Flows', color: '#10b981', gradientId: 'gradConn' },
  { key: 'uniqueDestinations', label: 'Unique Target Hosts', color: '#f59e0b', gradientId: 'gradDest' },
  { key: 'suspicious', label: 'Anomalous Packets', color: '#f43f5e', gradientId: 'gradSusp' },
];

const ranges = ['5m', '15m', '30m', '1h', '6h', '24h'] as const;

export function TrafficCharts({ data }: TrafficChartsProps) {
  const [range, setRange] = useState<string>('30m');

  const rangeMinutes: Record<string, number> = {
    '5m': 5, '15m': 15, '30m': 30, '1h': 60, '6h': 360, '24h': 1440,
  };
  const sliceCount = Math.min(data.length, rangeMinutes[range] || 30);
  const visibleData = data.slice(-sliceCount);

  return (
    <div className="glass-panel p-4 rounded-lg transition-all duration-200">
      {/* Range Selector Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Activity size={15} style={{ color: 'var(--color-cyan-accent)' }} />
          <span className="text-[12.5px] font-bold tracking-wide" style={{ color: 'var(--color-text-primary)' }}>
            REAL-TIME TELEMETRY & NETWORK ACTIVITY
          </span>
        </div>
        <div className="flex gap-1 p-0.5 rounded-md border" style={{ background: 'var(--color-slate-surface)', borderColor: 'var(--color-slate-border)' }}>
          {ranges.map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className="px-2 py-0.5 text-[10px] font-mono font-medium rounded transition-all"
              style={{
                background: range === r ? 'var(--color-slate-raised)' : 'transparent',
                color: range === r ? 'var(--color-now-accent)' : 'var(--color-text-muted)',
                fontWeight: range === r ? 700 : 500,
              }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* 2x2 Glowing Chart Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {metrics.map(({ key, label, color, gradientId }) => (
          <div
            key={key}
            className="p-3 rounded-md border transition-all"
            style={{
              background: 'var(--color-slate-surface)',
              borderColor: 'var(--color-slate-border)',
            }}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                {label}
              </span>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
            </div>

            <div style={{ height: 80 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={visibleData} margin={{ top: 4, right: 4, bottom: 0, left: -22 }}>
                  <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={color} stopOpacity={0.4} />
                      <stop offset="95%" stopColor={color} stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="var(--color-slate-border)"
                    strokeDasharray="2 4"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 9, fill: 'var(--color-text-muted)' }}
                    axisLine={{ stroke: 'var(--color-slate-border)' }}
                    tickLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tick={{ fontSize: 9, fill: 'var(--color-text-muted)' }}
                    axisLine={false}
                    tickLine={false}
                    width={32}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--color-slate-raised)',
                      border: '1px solid var(--color-slate-border)',
                      borderRadius: 6,
                      fontSize: 11,
                      color: 'var(--color-text-primary)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
                    }}
                    itemStyle={{ color: 'var(--color-text-primary)' }}
                    labelStyle={{ color: 'var(--color-text-muted)', fontSize: 10, fontWeight: 600 }}
                  />
                  <Area
                    type="monotone"
                    dataKey={key}
                    stroke={color}
                    fill={`url(#${gradientId})`}
                    strokeWidth={1.8}
                    dot={false}
                    activeDot={{ r: 3, strokeWidth: 0, fill: color }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
