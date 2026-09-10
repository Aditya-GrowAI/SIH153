import { useState } from 'react';
import type { TrajectoryStep } from '../../types';
import { riskColors } from '../../styles/tokens';
import { Shield, Search, ArrowUpRight } from 'lucide-react';

interface ForecastTableProps {
  trajectory: TrajectoryStep[];
}

export function ForecastTable({ trajectory }: ForecastTableProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const predictedSteps = trajectory.filter(
    (step) =>
      step.status === 'predicted' &&
      (step.stage.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (step.mitreTechnique && step.mitreTechnique.toLowerCase().includes(searchTerm.toLowerCase())))
  );

  return (
    <div
      className="glass-panel p-5 rounded-lg flex flex-col justify-between"
      style={{
        background: 'var(--color-slate-surface)',
        borderColor: 'var(--color-slate-border)',
      }}
    >
      {/* Header bar with Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Shield size={16} className="text-amber-400" />
          <h2 className="text-[14px] font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
            Multi-step Forecast Trajectory
          </h2>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11.5px] w-full sm:w-48"
            style={{
              background: 'var(--color-slate-base)',
              borderColor: 'var(--color-slate-border)',
            }}
          >
            <Search size={13} style={{ color: 'var(--color-text-muted)' }} />
            <input
              type="text"
              placeholder="Search technique or stage..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent border-none outline-none text-[11.5px] w-full"
              style={{ color: 'var(--color-text-primary)' }}
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th
                className="pb-2.5 text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-slate-border)' }}
              >
                Lookahead
              </th>
              <th
                className="pb-2.5 text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-slate-border)' }}
              >
                Predicted Stage
              </th>
              <th
                className="pb-2.5 text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-slate-border)' }}
              >
                Probability
              </th>
              <th
                className="pb-2.5 text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-slate-border)' }}
              >
                Confidence
              </th>
              <th
                className="pb-2.5 text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-slate-border)' }}
              >
                MITRE Tactic
              </th>
              <th
                className="pb-2.5 text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-slate-border)' }}
              >
                MITRE Technique
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-slate-border)]">
            {predictedSteps.map((step) => {
              const probColor =
                step.probability > 0.7
                  ? riskColors.high
                  : step.probability > 0.4
                  ? riskColors.medium
                  : riskColors.low;

              return (
                <tr
                  key={step.step}
                  className="transition-colors hover:bg-[var(--color-slate-raised)]/50 group"
                >
                  <td className="py-3 text-[12px] font-mono font-bold" style={{ color: 'var(--color-now-accent)' }}>
                    T+{step.step}
                  </td>
                  <td className="py-3 text-[13px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    <span className="flex items-center gap-1.5">
                      {step.stage}
                      <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity text-cyan-400" />
                    </span>
                  </td>
                  <td className="py-3 text-[12px] font-mono font-bold text-tabular" style={{ color: probColor }}>
                    <div className="flex items-center gap-2">
                      <div className="w-12 h-1.5 rounded-full bg-[var(--color-slate-base)] overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${step.probability * 100}%`, background: probColor }} />
                      </div>
                      <span>{Math.round(step.probability * 100)}%</span>
                    </div>
                  </td>
                  <td className="py-3 text-[12px] font-mono text-tabular" style={{ color: 'var(--color-text-secondary)' }}>
                    {Math.round(step.confidence * 100)}%
                  </td>
                  <td className="py-3 text-[12px]" style={{ color: 'var(--color-text-secondary)' }}>
                    {step.mitreTactic || '—'}
                  </td>
                  <td className="py-3 text-[12px]">
                    {step.mitreTechnique ? (
                      <span className="flex items-center gap-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                        <span
                          className="text-mono font-mono text-[10px] px-1.5 py-0.5 rounded border"
                          style={{
                            background: 'var(--color-slate-raised)',
                            borderColor: 'var(--color-slate-border)',
                            color: 'var(--color-now-accent)',
                          }}
                        >
                          {step.mitreTechniqueId}
                        </span>
                        {step.mitreTechnique}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--color-text-muted)' }}>—</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {predictedSteps.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[12.5px]" style={{ color: 'var(--color-text-muted)' }}>
                  No matching forecast trajectory steps found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
