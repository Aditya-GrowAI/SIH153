import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { chartDefaults, riskColors, colors } from '../styles/tokens';
import { LineChart } from 'lucide-react';

const mockModelData = [
  { name: 'Baseline (RF)', f1: 0.65, leadTime: 1.2 },
  { name: 'LSTM', f1: 0.82, leadTime: 4.5 },
  { name: 'Transformer', f1: 0.85, leadTime: 4.8 },
  { name: 'GNN Fusion', f1: 0.89, leadTime: 5.2 },
  { name: 'World Model', f1: 0.94, leadTime: 7.5 },
];

export function ModelEvaluationPage() {
  return (
    <div className="p-4 space-y-4 max-w-[1200px] mx-auto">
      <div className="mb-4">
        <h1 className="text-[18px] font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Model Evaluation
        </h1>
        <p className="text-[13px]" style={{ color: 'var(--color-text-muted)' }}>
          Research benchmark comparing temporal forecasting architectures.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-5 rounded-sm" style={{ background: 'var(--color-slate-surface)' }}>
          <h2 className="text-[14px] font-medium flex items-center gap-2 mb-6" style={{ color: 'var(--color-text-secondary)' }}>
            <LineChart size={16} />
            F1 Score Comparison
          </h2>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockModelData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <CartesianGrid stroke={chartDefaults.gridStroke} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} domain={[0, 1]} />
                <RechartsTooltip 
                  cursor={{ fill: 'var(--color-slate-raised)' }}
                  contentStyle={{ background: chartDefaults.tooltipBg, border: `1px solid ${chartDefaults.tooltipBorder}`, borderRadius: 4, fontSize: 12, color: chartDefaults.tooltipText }}
                />
                <Bar dataKey="f1" fill={riskColors.high} radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 rounded-sm" style={{ background: 'var(--color-slate-surface)' }}>
          <h2 className="text-[14px] font-medium flex items-center gap-2 mb-6" style={{ color: 'var(--color-text-secondary)' }}>
            <LineChart size={16} />
            Average Lead Time (Minutes)
          </h2>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockModelData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <CartesianGrid stroke={chartDefaults.gridStroke} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                <RechartsTooltip 
                  cursor={{ fill: 'var(--color-slate-raised)' }}
                  contentStyle={{ background: chartDefaults.tooltipBg, border: `1px solid ${chartDefaults.tooltipBorder}`, borderRadius: 4, fontSize: 12, color: chartDefaults.tooltipText }}
                />
                <Bar dataKey="leadTime" fill={colors.info} radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
