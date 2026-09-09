import { ArrowRight } from 'lucide-react';
import type { AttackStage } from '../../types';

interface NextAttackStateProps {
  currentStage: AttackStage;
  nextStage: AttackStage;
  probability: number;
  confidence: number;
  forecastHorizon: number;
}

export function NextAttackState({
  currentStage,
  nextStage,
  probability,
  confidence,
  forecastHorizon,
}: NextAttackStateProps) {
  const confidenceLabel = confidence >= 0.85 ? 'High' : confidence >= 0.6 ? 'Medium' : 'Low';

  return (
    <div
      className="p-4 rounded-sm"
      style={{
        background: 'var(--color-slate-surface)',
        border: '1px dashed var(--color-slate-border)',
        opacity: 0.92,
      }}
    >
      {/* Sentence-case heading */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-[13px] font-medium" style={{ color: 'var(--color-text-secondary)' }}>
          Likely next
        </span>
        <ArrowRight size={14} style={{ color: 'var(--color-text-muted)' }} />
        <span className="text-[15px] font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          {nextStage}
        </span>
      </div>

      {/* Compact stacked fields — no badge per field */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between">
          <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>Probability</span>
          <span className="text-[14px] font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            {Math.round(probability * 100)}%
          </span>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>Confidence</span>
          <span className="text-[13px]" style={{ color: 'var(--color-text-secondary)' }}>
            {confidenceLabel}
          </span>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>Forecast horizon</span>
          <span className="text-[13px]" style={{ color: 'var(--color-text-secondary)' }}>
            {forecastHorizon} windows
          </span>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>Current state</span>
          <span className="text-[13px]" style={{ color: 'var(--color-text-secondary)' }}>
            {currentStage}
          </span>
        </div>
      </div>
    </div>
  );
}
