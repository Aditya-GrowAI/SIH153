import { riskColors } from '../../styles/tokens';

interface ProbabilityDistributionProps {
  probabilities: Record<string, number>;
}

export function ProbabilityDistribution({ probabilities }: ProbabilityDistributionProps) {
  const sorted = Object.entries(probabilities).sort((a, b) => b[1] - a[1]);

  return (
    <div
      className="p-5 rounded-sm"
      style={{ background: 'var(--color-slate-surface)' }}
    >
      <h2 className="text-subhead mb-4" style={{ color: 'var(--color-text-primary)' }}>
        Next stage probability distribution
      </h2>

      <div className="flex flex-col gap-3">
        {sorted.map(([stage, prob]) => {
          const color = prob > 0.7 ? riskColors.high : prob > 0.4 ? riskColors.medium : riskColors.low;
          return (
            <div key={stage} className="flex items-center gap-3">
              <span
                className="text-[12px] w-[140px] truncate shrink-0"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {stage}
              </span>
              <div className="flex-1 h-[6px] rounded-full" style={{ background: 'var(--color-slate-border)' }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${prob * 100}%`, background: color }}
                />
              </div>
              <span
                className="text-[12px] font-medium w-[40px] text-right shrink-0 text-tabular"
                style={{ color: 'var(--color-text-primary)' }}
              >
                {Math.round(prob * 100)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
