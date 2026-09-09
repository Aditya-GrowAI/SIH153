import type { TrajectoryStep } from '../../types';
import { riskColors } from '../../styles/tokens';

interface ForecastTableProps {
  trajectory: TrajectoryStep[];
}

export function ForecastTable({ trajectory }: ForecastTableProps) {
  // Only show predicted steps
  const predictedSteps = trajectory.filter(step => step.status === 'predicted');

  return (
    <div
      className="p-5 rounded-sm"
      style={{ background: 'var(--color-slate-surface)' }}
    >
      <h2 className="text-subhead mb-4" style={{ color: 'var(--color-text-primary)' }}>
        Multi-step forecast trajectory
      </h2>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="pb-3 text-[11px] font-medium" style={{ color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-slate-border)' }}>Horizon</th>
              <th className="pb-3 text-[11px] font-medium" style={{ color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-slate-border)' }}>Predicted Stage</th>
              <th className="pb-3 text-[11px] font-medium" style={{ color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-slate-border)' }}>Probability</th>
              <th className="pb-3 text-[11px] font-medium" style={{ color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-slate-border)' }}>Confidence</th>
              <th className="pb-3 text-[11px] font-medium" style={{ color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-slate-border)' }}>MITRE Tactic</th>
              <th className="pb-3 text-[11px] font-medium" style={{ color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-slate-border)' }}>MITRE Technique</th>
            </tr>
          </thead>
          <tbody>
            {predictedSteps.map((step) => {
              const probColor = step.probability > 0.7 ? riskColors.high : step.probability > 0.4 ? riskColors.medium : riskColors.low;
              
              return (
                <tr key={step.step} className="border-b last:border-0" style={{ borderColor: 'var(--color-slate-border)' }}>
                  <td className="py-3 text-[12px] font-medium" style={{ color: 'var(--color-text-secondary)' }}>T+{step.step}</td>
                  <td className="py-3 text-[13px] font-semibold" style={{ color: 'var(--color-text-primary)' }}>{step.stage}</td>
                  <td className="py-3 text-[12px] text-tabular" style={{ color: probColor }}>
                    {Math.round(step.probability * 100)}%
                  </td>
                  <td className="py-3 text-[12px] text-tabular" style={{ color: 'var(--color-text-secondary)' }}>
                    {Math.round(step.confidence * 100)}%
                  </td>
                  <td className="py-3 text-[12px]" style={{ color: 'var(--color-text-secondary)' }}>{step.mitreTactic || '—'}</td>
                  <td className="py-3 text-[12px]">
                    {step.mitreTechnique ? (
                      <span className="flex items-center gap-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                        <span className="text-tabular text-[10px] px-1 rounded-sm" style={{ background: 'var(--color-slate-raised)', border: '1px solid var(--color-slate-border)' }}>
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
                <td colSpan={6} className="py-6 text-center text-[12px]" style={{ color: 'var(--color-text-muted)' }}>
                  No predicted steps available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
