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
import { colors, chartDefaults } from '../../styles/tokens';

interface TrafficChartsProps {
  data: TrafficDataPoint[];
}

type ChartMetric = 'volume' | 'connections' | 'uniqueDestinations' | 'suspicious';

const metrics: { key: ChartMetric; label: string; color: string }[] = [
  { key: 'volume', label: 'Traffic volume', color: colors.info },
  { key: 'connections', label: 'Connections', color: colors.textSecondary },
  { key: 'uniqueDestinations', label: 'Unique destinations', color: colors.riskMedium },
  { key: 'suspicious', label: 'Suspicious flows', color: colors.riskHigh },
];

const ranges = ['5m', '15m', '30m', '1h', '6h', '24h'] as const;

export function TrafficCharts({ data }: TrafficChartsProps) {
  const [range, setRange] = useState<string>('30m');

  // Filter data based on range (simplified for mock — just slice)
  const rangeMinutes: Record<string, number> = {
    '5m': 5, '15m': 15, '30m': 30, '1h': 60, '6h': 360, '24h': 1440,
  };
  const sliceCount = Math.min(data.length, rangeMinutes[range] || 30);
  const visibleData = data.slice(-sliceCount);

  return (
    <div>
      {/* Range selector */}
      <div className="flex items-center justify-between mb-2 px-1">
        <span className="text-[12px] font-medium" style={{ color: 'var(--color-text-secondary)' }}>
          Network activity
        </span>
        <div className="flex gap-0.5">
          {ranges.map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className="px-2 py-0.5 text-[10px] font-medium rounded transition-colors"
              style={{
                background: range === r ? 'var(--color-slate-raised)' : 'transparent',
                color: range === r ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                border: range === r ? '1px solid var(--color-slate-border)' : '1px solid transparent',
              }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* 2x2 chart grid — dense, quiet */}
      <div className="grid grid-cols-2 gap-2">
        {metrics.map(({ key, label, color }) => (
          <div
            key={key}
            className="p-2 rounded-sm"
            style={{ background: 'var(--color-slate-surface)' }}
          >
            <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
              {label}
            </span>
            <div style={{ height: 72 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={visibleData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                  <CartesianGrid
                    stroke={chartDefaults.gridStroke}
                    strokeDasharray="2 4"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 9, fill: chartDefaults.axisTickFill }}
                    axisLine={{ stroke: chartDefaults.axisStroke }}
                    tickLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tick={{ fontSize: 9, fill: chartDefaults.axisTickFill }}
                    axisLine={false}
                    tickLine={false}
                    width={30}
                  />
                  <Tooltip
                    contentStyle={{
                      background: chartDefaults.tooltipBg,
                      border: `1px solid ${chartDefaults.tooltipBorder}`,
                      borderRadius: 4,
                      fontSize: 11,
                      color: chartDefaults.tooltipText,
                    }}
                    itemStyle={{ color: chartDefaults.tooltipText }}
                    labelStyle={{ color: colors.textMuted, fontSize: 10 }}
                  />
                  <Area
                    type="monotone"
                    dataKey={key}
                    stroke={color}
                    fill={color}
                    fillOpacity={0.08}
                    strokeWidth={1.5}
                    dot={false}
                    activeDot={{ r: 2, strokeWidth: 0 }}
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
