import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import { Brain, HelpCircle, CheckSquare, Square, Zap, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { mockFeatureImportance, mockTemporalContribution } from '../mock-data/explainability';
import { chartDefaults, riskColors } from '../styles/tokens';

export function ExplainabilityPage() {
  const [selectedModel, setSelectedModel] = useState('World Model v4.8 (Temporal GNN)');
  const [counterfactualStates, setCounterfactualStates] = useState<Record<number, boolean>>({
    0: false,
    1: false,
    2: false,
  });

  const counterfactuals = [
    {
      id: 0,
      condition: 'Isolate SMB Port 445 Volume (< 100 req/sec)',
      impact: '-51% Threat Reduction',
      currentProb: 0.82,
      newProb: 0.31,
      newStage: 'Discovery',
    },
    {
      id: 1,
      condition: 'Restrict Internal Subnet Inter-Communication (< 20%)',
      impact: '-37% Threat Reduction',
      currentProb: 0.82,
      newProb: 0.45,
      newStage: 'Command & Control',
    },
    {
      id: 2,
      condition: 'Block New Source-Dest IP Pairs (5m Window)',
      impact: '-67% Threat Reduction',
      currentProb: 0.82,
      newProb: 0.15,
      newStage: 'Normal',
    },
  ];

  const activeReductions = Object.entries(counterfactualStates).filter(([, active]) => active).length;
  const currentRiskProb = activeReductions === 0 ? 0.82 : activeReductions === 1 ? 0.35 : 0.12;

  const toggleCounterfactual = (id: number) => {
    setCounterfactualStates((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto pb-6">
      <PageHeader
        title="Model Interpretability & SHAP Explainability"
        subtitle="Transparent neural explanation of latent temporal world model predictions using SHAP values & Counterfactual analysis."
        icon={Brain}
        badge="XAI ENGINE"
      />

      {/* Model Selector Bar */}
      <div
        className="glass-panel p-4 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
        style={{
          background: 'var(--color-slate-surface)',
          borderColor: 'var(--color-slate-border)',
        }}
      >
        <div className="flex items-center gap-2">
          <Zap size={16} className="text-cyan-400" />
          <span className="text-[13px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Active AI Model Architecture:
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['World Model v4.8 (Temporal GNN)', 'GNN Fusion v3.2', 'LSTM Ensemble'].map((m) => (
            <button
              key={m}
              onClick={() => setSelectedModel(m)}
              className="px-3 py-1.5 rounded-md text-[11.5px] font-medium border transition-all"
              style={{
                color: selectedModel === m ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                background: selectedModel === m ? 'var(--color-slate-raised)' : 'transparent',
                borderColor: selectedModel === m ? 'var(--color-now-accent)' : 'var(--color-slate-border)',
                boxShadow: selectedModel === m ? '0 0 10px rgba(0, 242, 254, 0.2)' : 'none',
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* SHAP Feature Importance */}
        <div
          className="lg:col-span-6 glass-panel p-5 rounded-lg flex flex-col justify-between"
          style={{
            background: 'var(--color-slate-surface)',
            borderColor: 'var(--color-slate-border)',
          }}
        >
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-[15px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
                Feature Importance (SHAP Values)
              </h2>
              <p className="text-[12px]" style={{ color: 'var(--color-text-muted)' }}>
                Top features driving the current attack stage prediction.
              </p>
            </div>
            <HelpCircle size={16} style={{ color: 'var(--color-text-muted)' }} />
          </div>

          <div style={{ height: 360 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={mockFeatureImportance}
                layout="vertical"
                margin={{ top: 0, right: 20, bottom: 0, left: 60 }}
              >
                <CartesianGrid
                  stroke={chartDefaults.gridStroke}
                  strokeDasharray="3 3"
                  horizontal={true}
                  vertical={false}
                />
                <XAxis type="number" hide />
                <YAxis
                  dataKey="feature"
                  type="category"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
                  width={180}
                />
                <RechartsTooltip
                  cursor={{ fill: 'var(--color-slate-raised)' }}
                  contentStyle={{
                    background: chartDefaults.tooltipBg,
                    border: `1px solid ${chartDefaults.tooltipBorder}`,
                    borderRadius: 6,
                    fontSize: 12,
                    color: chartDefaults.tooltipText,
                  }}
                  itemStyle={{ color: 'var(--color-now-accent)' }}
                />
                <Bar
                  dataKey="importance"
                  fill="url(#shapGradient)"
                  radius={[0, 4, 4, 0]}
                  barSize={16}
                />
                <defs>
                  <linearGradient id="shapGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="var(--color-now-accent)" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="var(--color-now-accent)" stopOpacity={1} />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 6 Cols: Temporal Contribution + Counterfactual Simulator */}
        <div className="lg:col-span-6 space-y-3.5 flex flex-col">
          {/* Temporal Contribution */}
          <div
            className="glass-panel p-5 rounded-lg flex-1"
            style={{
              background: 'var(--color-slate-surface)',
              borderColor: 'var(--color-slate-border)',
            }}
          >
            <div className="flex justify-between items-center mb-3">
              <div>
                <h2 className="text-[15px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  Temporal Attention & Memory Weight
                </h2>
                <p className="text-[12px]" style={{ color: 'var(--color-text-muted)' }}>
                  Influence of historical network windows on present state.
                </p>
              </div>
              <span
                className="text-[10px] font-mono px-2 py-0.5 rounded border"
                style={{
                  background: 'var(--color-slate-raised)',
                  borderColor: 'var(--color-slate-border)',
                  color: 'var(--color-now-accent)',
                }}
              >
                ATTENTION HEADS
              </span>
            </div>

            <div style={{ height: 160 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={mockTemporalContribution}
                  margin={{ top: 10, right: 10, bottom: 0, left: -20 }}
                >
                  <CartesianGrid stroke={chartDefaults.gridStroke} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="time" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <RechartsTooltip
                    contentStyle={{
                      background: chartDefaults.tooltipBg,
                      border: `1px solid ${chartDefaults.tooltipBorder}`,
                      borderRadius: 6,
                      fontSize: 12,
                      color: chartDefaults.tooltipText,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="contribution"
                    stroke={riskColors.high}
                    fill={riskColors.high}
                    fillOpacity={0.25}
                    strokeWidth={2}
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Interactive Counterfactual Simulator */}
          <div
            className="glass-panel p-5 rounded-lg flex-1"
            style={{
              background: 'var(--color-slate-surface)',
              borderColor: 'var(--color-slate-border)',
            }}
          >
            <div className="flex justify-between items-center mb-3">
              <div>
                <h2 className="text-[15px] font-bold flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
                  <ShieldCheck size={16} className="text-emerald-400" /> What-If Counterfactual Simulator
                </h2>
                <p className="text-[12px]" style={{ color: 'var(--color-text-muted)' }}>
                  Toggle defense policies to simulate real-time threat score reduction.
                </p>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-muted block">Simulated Threat</span>
                <span className="text-[15px] font-mono font-bold text-emerald-400">
                  {Math.round(currentRiskProb * 100)}%
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {counterfactuals.map((cf) => {
                const isActive = counterfactualStates[cf.id];
                return (
                  <div
                    key={cf.id}
                    onClick={() => toggleCounterfactual(cf.id)}
                    className="flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all hover:border-cyan-500/50"
                    style={{
                      background: isActive ? 'rgba(16, 185, 129, 0.1)' : 'var(--color-slate-raised)',
                      borderColor: isActive ? 'var(--color-emerald-accent)' : 'var(--color-slate-border)',
                    }}
                  >
                    <div className="flex items-center gap-3">
                      {isActive ? (
                        <CheckSquare size={16} className="text-emerald-400 shrink-0" />
                      ) : (
                        <Square size={16} className="text-slate-500 shrink-0" />
                      )}
                      <span className="text-[12px] font-medium" style={{ color: 'var(--color-text-primary)' }}>
                        {cf.condition}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded border"
                        style={{
                          background: isActive ? 'rgba(16, 185, 129, 0.2)' : 'var(--color-slate-base)',
                          borderColor: isActive ? 'var(--color-emerald-accent)' : 'var(--color-slate-border)',
                          color: isActive ? 'var(--color-emerald-accent)' : 'var(--color-text-secondary)',
                        }}
                      >
                        {cf.impact}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
