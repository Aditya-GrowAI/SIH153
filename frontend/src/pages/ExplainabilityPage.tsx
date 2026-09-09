import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { mockFeatureImportance, mockTemporalContribution, mockCounterfactuals } from '../mock-data/explainability';
import { chartDefaults, riskColors } from '../styles/tokens';
import { HelpCircle, RefreshCcw } from 'lucide-react';

export function ExplainabilityPage() {
  return (
    <div className="p-4 space-y-4 max-w-[1200px] mx-auto">
      <div className="mb-4">
        <h1 className="text-[18px] font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Model Explainability
        </h1>
        <p className="text-[13px]" style={{ color: 'var(--color-text-muted)' }}>
          Research-quality interface interpreting the latent world model's temporal forecasts using SHAP and Counterfactuals.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Feature Importance */}
        <div className="p-5 rounded-sm flex flex-col" style={{ background: 'var(--color-slate-surface)' }}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-[14px] font-medium" style={{ color: 'var(--color-text-secondary)' }}>
              Feature Importance (SHAP)
            </h2>
            <HelpCircle size={14} style={{ color: 'var(--color-text-muted)' }} />
          </div>
          <div className="flex-1" style={{ minHeight: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockFeatureImportance} layout="vertical" margin={{ top: 0, right: 20, bottom: 0, left: 40 }}>
                <CartesianGrid stroke={chartDefaults.gridStroke} strokeDasharray="3 3" horizontal={true} vertical={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="feature" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} width={160} />
                <RechartsTooltip 
                  cursor={{ fill: 'var(--color-slate-raised)' }}
                  contentStyle={{ background: chartDefaults.tooltipBg, border: `1px solid ${chartDefaults.tooltipBorder}`, borderRadius: 4, fontSize: 12, color: chartDefaults.tooltipText }}
                  itemStyle={{ color: 'var(--color-now-accent)' }}
                />
                <Bar dataKey="importance" fill="var(--color-now-accent)" radius={[0, 4, 4, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-4 flex flex-col">
          {/* Temporal Contribution */}
          <div className="p-5 rounded-sm flex-1" style={{ background: 'var(--color-slate-surface)' }}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-[14px] font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                Temporal Contribution Map
              </h2>
              <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>Influence of past time windows</span>
            </div>
            <div style={{ height: 160 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockTemporalContribution} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid stroke={chartDefaults.gridStroke} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="time" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <RechartsTooltip 
                    contentStyle={{ background: chartDefaults.tooltipBg, border: `1px solid ${chartDefaults.tooltipBorder}`, borderRadius: 4, fontSize: 12, color: chartDefaults.tooltipText }}
                  />
                  <Area type="monotone" dataKey="contribution" stroke={riskColors.high} fill={riskColors.high} fillOpacity={0.2} strokeWidth={2} activeDot={{ r: 4 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Counterfactuals */}
          <div className="p-5 rounded-sm flex-1" style={{ background: 'var(--color-slate-surface)' }}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-[14px] font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                Counterfactual Analysis
              </h2>
              <RefreshCcw size={14} style={{ color: 'var(--color-text-muted)' }} />
            </div>
            <div className="space-y-3">
              {mockCounterfactuals.map((cf, idx) => (
                <div key={idx} className="flex justify-between items-center p-3 rounded-sm" style={{ background: 'var(--color-slate-raised)', border: '1px solid var(--color-slate-border)' }}>
                  <span className="text-[12px]" style={{ color: 'var(--color-text-primary)' }}>{cf.condition}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] line-through opacity-50 text-tabular" style={{ color: 'var(--color-text-muted)' }}>
                      {Math.round(cf.currentProb * 100)}%
                    </span>
                    <span className="text-[13px] font-medium text-tabular" style={{ color: 'var(--color-now-accent)' }}>
                      → {Math.round(cf.newProb * 100)}% ({cf.newStage})
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
