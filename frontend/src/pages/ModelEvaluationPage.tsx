import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';
import { BarChart3, Trophy } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { chartDefaults } from '../styles/tokens';

const mockModelData = [
  { name: 'Baseline (RF)', f1: 0.65, leadTime: 1.2, latency: 4, recall: 0.62 },
  { name: 'LSTM', f1: 0.82, leadTime: 4.5, latency: 18, recall: 0.81 },
  { name: 'Transformer', f1: 0.85, leadTime: 4.8, latency: 25, recall: 0.84 },
  { name: 'GNN Fusion', f1: 0.89, leadTime: 5.2, latency: 15, recall: 0.88 },
  { name: 'World Model (Ours)', f1: 0.94, leadTime: 7.5, latency: 12, recall: 0.95 },
];

export function ModelEvaluationPage() {
  const [selectedDataset, setSelectedDataset] = useState('CTU-13 Benchmark');

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto pb-6">
      <PageHeader
        title="Model Benchmark & Performance Evaluation"
        subtitle="Empirical comparison of temporal forecasting models across F1-score, lead time, and inference latency."
        icon={BarChart3}
        badge="BENCHMARK"
      />

      {/* Test Scenario Selector */}
      <div
        className="glass-panel p-4 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
        style={{
          background: 'var(--color-slate-surface)',
          borderColor: 'var(--color-slate-border)',
        }}
      >
        <div className="flex items-center gap-2">
          <Trophy size={16} className="text-amber-400" />
          <span className="text-[13px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Evaluation Dataset Scenario:
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['CTU-13 Benchmark', 'UNSW-NB15 Synthetic', 'CIC-IDS2017 Live'].map((d) => (
            <button
              key={d}
              onClick={() => setSelectedDataset(d)}
              className="px-3 py-1.5 rounded-md text-[11.5px] font-medium border transition-all"
              style={{
                color: selectedDataset === d ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                background: selectedDataset === d ? 'var(--color-slate-raised)' : 'transparent',
                borderColor: selectedDataset === d ? 'var(--color-now-accent)' : 'var(--color-slate-border)',
                boxShadow: selectedDataset === d ? '0 0 10px rgba(0, 242, 254, 0.2)' : 'none',
              }}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Top Model Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
        <div
          className="glass-panel p-4 rounded-lg flex flex-col justify-between"
          style={{ background: 'var(--color-slate-surface)', borderColor: 'var(--color-slate-border)' }}
        >
          <span className="text-[10px] font-bold uppercase" style={{ color: 'var(--color-text-muted)' }}>Top Architecture</span>
          <span className="text-[16px] font-bold text-cyan-400 mt-1">World Model (Temporal GNN)</span>
          <span className="text-[11px] mt-1" style={{ color: 'var(--color-text-muted)' }}>Highest F1 & Lead Time</span>
        </div>

        <div
          className="glass-panel p-4 rounded-lg flex flex-col justify-between"
          style={{ background: 'var(--color-slate-surface)', borderColor: 'var(--color-slate-border)' }}
        >
          <span className="text-[10px] font-bold uppercase" style={{ color: 'var(--color-text-muted)' }}>Peak F1 Score</span>
          <span className="text-[20px] font-mono font-bold text-emerald-400 mt-1">0.94</span>
          <span className="text-[11px] mt-1" style={{ color: 'var(--color-text-muted)' }}>+5.6% vs GNN Fusion</span>
        </div>

        <div
          className="glass-panel p-4 rounded-lg flex flex-col justify-between"
          style={{ background: 'var(--color-slate-surface)', borderColor: 'var(--color-slate-border)' }}
        >
          <span className="text-[10px] font-bold uppercase" style={{ color: 'var(--color-text-muted)' }}>Average Lead Time</span>
          <span className="text-[20px] font-mono font-bold text-amber-400 mt-1">7.5 mins</span>
          <span className="text-[11px] mt-1" style={{ color: 'var(--color-text-muted)' }}>+2.3 min advance notice</span>
        </div>

        <div
          className="glass-panel p-4 rounded-lg flex flex-col justify-between"
          style={{ background: 'var(--color-slate-surface)', borderColor: 'var(--color-slate-border)' }}
        >
          <span className="text-[10px] font-bold uppercase" style={{ color: 'var(--color-text-muted)' }}>Inference Latency</span>
          <span className="text-[20px] font-mono font-bold text-cyan-400 mt-1">12 ms</span>
          <span className="text-[11px] mt-1" style={{ color: 'var(--color-text-muted)' }}>Real-time sub-second SOC</span>
        </div>
      </div>

      {/* Comparison Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* F1 Score Bar Chart */}
        <div
          className="glass-panel p-5 rounded-lg"
          style={{ background: 'var(--color-slate-surface)', borderColor: 'var(--color-slate-border)' }}
        >
          <h2 className="text-[15px] font-bold mb-4" style={{ color: 'var(--color-text-primary)' }}>
            F1-Score Comparison Across Architectures
          </h2>
          <div style={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockModelData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                <CartesianGrid stroke={chartDefaults.gridStroke} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} domain={[0, 1]} />
                <RechartsTooltip
                  cursor={{ fill: 'var(--color-slate-raised)' }}
                  contentStyle={{
                    background: chartDefaults.tooltipBg,
                    border: `1px solid ${chartDefaults.tooltipBorder}`,
                    borderRadius: 6,
                    fontSize: 12,
                    color: chartDefaults.tooltipText,
                  }}
                />
                <Bar dataKey="f1" fill="var(--color-now-accent)" radius={[4, 4, 0, 0]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lead Time Bar Chart */}
        <div
          className="glass-panel p-5 rounded-lg"
          style={{ background: 'var(--color-slate-surface)', borderColor: 'var(--color-slate-border)' }}
        >
          <h2 className="text-[15px] font-bold mb-4" style={{ color: 'var(--color-text-primary)' }}>
            Average Attack Lead Time Window (Minutes)
          </h2>
          <div style={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockModelData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                <CartesianGrid stroke={chartDefaults.gridStroke} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                <RechartsTooltip
                  cursor={{ fill: 'var(--color-slate-raised)' }}
                  contentStyle={{
                    background: chartDefaults.tooltipBg,
                    border: `1px solid ${chartDefaults.tooltipBorder}`,
                    borderRadius: 6,
                    fontSize: 12,
                    color: chartDefaults.tooltipText,
                  }}
                />
                <Bar dataKey="leadTime" fill="var(--color-risk-medium)" radius={[4, 4, 0, 0]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
