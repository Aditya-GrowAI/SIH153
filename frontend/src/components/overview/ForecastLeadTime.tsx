import { Timer } from 'lucide-react';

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
      className="p-4 rounded-sm"
      style={{
        background: 'var(--color-slate-surface)',
      }}
    >
      <div className="flex items-center gap-2 mb-3">
        <Timer size={15} style={{ color: 'var(--color-text-muted)' }} />
        <span className="text-[13px] font-medium" style={{ color: 'var(--color-text-secondary)' }}>
          Forecast lead time
        </span>
      </div>

      {/* Hero number */}
      <div className="mb-2">
        <span
          className="text-[28px] font-bold leading-none"
          style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}
        >
          {formatLead(currentSeconds)}
        </span>
      </div>

      <p className="text-[11px] mb-3" style={{ color: 'var(--color-text-muted)', lineHeight: 1.4 }}>
        Estimated time between first forecast and observed attack transition.
      </p>

      {/* Historical values */}
      <div className="flex gap-4">
        <CompactStat label="Historical avg" value={historicalAvg} />
        <CompactStat label="Best" value={best} />
        <CompactStat label="Median" value={median} />
      </div>
    </div>
  );
}

function CompactStat({ label, value }: { label: string; value?: number }) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
        {label}
      </span>
      <span className="text-[12px] font-medium" style={{ color: 'var(--color-text-secondary)' }}>
        {value != null ? formatLead(value) : 'Pending'}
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
