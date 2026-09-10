import { Timer, TrendingUp } from 'lucide-react';

interface ForecastLeadTimeProps {
  currentSeconds: number;
  historicalAvg?: number;
  best?: number;
  median?: number;
}

export function ForecastLeadTime({
  currentSeconds,
  historicalAvg,
  best,
  median,
}: ForecastLeadTimeProps) {
  return (
    <div
      className="glass-panel p-4 rounded-lg flex flex-col justify-between transition-all duration-200 relative overflow-hidden"
      style={{
        borderTop: '2px solid var(--color-emerald-accent)',
      }}
    >
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold tracking-wider uppercase" style={{ color: 'var(--color-text-muted)' }}>
            EARLY WARNING LEAD
          </span>
          <span
            className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[9.5px] font-mono font-bold"
            style={{
              background: 'rgba(16, 185, 129, 0.12)',
              color: 'var(--color-emerald-accent)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
            }}
          >
            <TrendingUp size={11} /> +6.4m ADVANTAGE
          </span>
        </div>

        {/* Lead time metric */}
        <div className="flex items-baseline gap-2 my-1">
          <Timer size={20} style={{ color: 'var(--color-emerald-accent)' }} />
          <span
            className="text-[26px] font-extrabold font-mono leading-none tracking-tight"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {formatLead(currentSeconds)}
          </span>
        </div>

        <p className="text-[11px] mt-1.5 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
          Pre-execution detection window ahead of conventional perimeter IDS triggers.
        </p>
      </div>

      {/* Historical benchmarks */}
      <div className="grid grid-cols-3 gap-2 pt-2 border-t mt-3" style={{ borderColor: 'var(--color-slate-border)' }}>
        <CompactStat label="HIST AVG" value={historicalAvg} />
        <CompactStat label="PEAK BEST" value={best} />
        <CompactStat label="MEDIAN" value={median} />
      </div>
    </div>
  );
}

function CompactStat({ label, value }: { label: string; value?: number }) {
  return (
    <div className="flex flex-col">
      <span className="text-[9.5px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
        {label}
      </span>
      <span className="text-[12px] font-bold font-mono" style={{ color: 'var(--color-text-secondary)' }}>
        {value != null ? formatLead(value) : '—'}
      </span>
    </div>
  );
}

function formatLead(seconds: number): string {
  if (seconds <= 0) return '—';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s.toString().padStart(2, '0')}s`;
}
