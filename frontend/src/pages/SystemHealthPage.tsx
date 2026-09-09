import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { chartDefaults, colors } from '../styles/tokens';
import { Activity } from 'lucide-react';

const mockSystemData = [
  { time: '10:00', cpu: 12, mem: 45, latency: 42 },
  { time: '10:05', cpu: 15, mem: 45, latency: 48 },
  { time: '10:10', cpu: 28, mem: 46, latency: 85 },
  { time: '10:15', cpu: 18, mem: 46, latency: 51 },
  { time: '10:20', cpu: 14, mem: 46, latency: 44 },
  { time: '10:25', cpu: 16, mem: 46, latency: 46 },
];

export function SystemHealthPage() {
  return (
    <div className="p-4 space-y-4 max-w-[1200px] mx-auto">
      <div className="mb-4">
        <h1 className="text-[18px] font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          System Health
        </h1>
        <p className="text-[13px]" style={{ color: 'var(--color-text-muted)' }}>
          Backend service status, model inference latency, and infrastructure metrics.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <MetricCard title="API Latency (p99)" value="46ms" status="optimal" />
        <MetricCard title="Model Inference Time" value="12ms" status="optimal" />
        <MetricCard title="Active Connections" value="1,248" status="normal" />
      </div>

      <div className="p-5 rounded-sm" style={{ background: 'var(--color-slate-surface)' }}>
        <h2 className="text-[14px] font-medium flex items-center gap-2 mb-6" style={{ color: 'var(--color-text-secondary)' }}>
          <Activity size={16} />
          Resource Utilization
        </h2>
        <div style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockSystemData} margin={{ top: 0, right: 20, bottom: 0, left: -20 }}>
              <CartesianGrid stroke={chartDefaults.gridStroke} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="time" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
              <RechartsTooltip 
                contentStyle={{ background: chartDefaults.tooltipBg, border: `1px solid ${chartDefaults.tooltipBorder}`, borderRadius: 4, fontSize: 12, color: chartDefaults.tooltipText }}
              />
              <Line type="monotone" dataKey="cpu" name="CPU %" stroke={colors.info} strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="mem" name="Memory %" stroke={colors.textSecondary} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, status }: { title: string, value: string, status: string }) {
  const isOptimal = status === 'optimal';
  return (
    <div className="p-4 rounded-sm" style={{ background: 'var(--color-slate-surface)' }}>
      <span className="text-[12px] block mb-2" style={{ color: isOptimal ? 'var(--color-text-muted)' : 'var(--color-text-secondary)' }}>{title}</span>
      <span className="text-[24px] font-semibold" style={{ color: 'var(--color-text-primary)' }}>{value}</span>
    </div>
  );
}
