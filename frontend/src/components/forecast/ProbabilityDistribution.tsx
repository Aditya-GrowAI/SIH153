import { Target, Layers } from 'lucide-react';

interface ProbabilityDistributionProps {
  probabilities: Record<string, number>;
}

export function ProbabilityDistribution({ probabilities }: ProbabilityDistributionProps) {
  const sorted = Object.entries(probabilities).sort((a, b) => b[1] - a[1]);

  return (
    <div
      className="glass-panel p-5 rounded-lg flex flex-col justify-between"
      style={{
        background: 'var(--color-slate-surface)',
        borderColor: 'var(--color-slate-border)',
      }}
    >
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Target size={16} className="text-cyan-400" />
            <h2 className="text-[14px] font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
              Stage Transition Probabilities
            </h2>
          </div>
          <span
            className="text-[10px] font-mono font-medium px-2 py-0.5 rounded"
            style={{
              background: 'var(--color-slate-raised)',
              color: 'var(--color-text-muted)',
              border: '1px solid var(--color-slate-border)',
            }}
          >
            TEMPORAL SOFTMAX
          </span>
        </div>

        <div className="space-y-3.5">
          {sorted.map(([stage, prob]) => {
            const color =
              prob > 0.7
                ? 'var(--color-risk-high)'
                : prob > 0.4
                ? 'var(--color-risk-medium)'
                : 'var(--color-now-accent)';

            return (
              <div key={stage} className="flex flex-col gap-1.5 group">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                    {stage}
                  </span>
                  <span className="font-mono font-bold text-tabular" style={{ color }}>
                    {Math.round(prob * 100)}%
                  </span>
                </div>

                <div
                  className="w-full h-2.5 rounded-full p-0.5 overflow-hidden border"
                  style={{
                    background: 'var(--color-slate-base)',
                    borderColor: 'var(--color-slate-border)',
                  }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-700 relative"
                    style={{
                      width: `${prob * 100}%`,
                      background: `linear-gradient(90deg, ${color}88, ${color})`,
                      boxShadow: `0 0 10px ${color}66`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div
        className="mt-6 pt-3 border-t flex items-center justify-between text-[11px]"
        style={{ borderColor: 'var(--color-slate-border)', color: 'var(--color-text-muted)' }}
      >
        <span className="flex items-center gap-1">
          <Layers size={12} /> Model Confidence
        </span>
        <span className="font-mono font-medium text-emerald-400">HIGH (92.4%)</span>
      </div>
    </div>
  );
}
