import { ChevronRight } from 'lucide-react';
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
}: NextAttackStateProps) {
  const confidenceLabel = confidence >= 0.85 ? 'HIGH' : confidence >= 0.6 ? 'MED' : 'LOW';
  const probPercent = Math.round(probability * 100);

  return (
    <div
      className="glass-panel p-4 rounded-lg flex flex-col justify-between transition-all relative overflow-hidden h-full"
      style={{
        borderTop: '2px solid var(--color-cyan-accent)',
      }}
    >
      <div>
        {/* Header Kicker */}
        <div className="flex items-center gap-1 text-[11px] font-mono tracking-wider text-[#7d98a7] mb-2">
          <span>LIKELY NEXT</span>
          <ChevronRight size={13} className="text-cyan-400" />
          <b className="text-[14px] text-slate-100 font-sans tracking-normal">{nextStage}</b>
          <span
            className="ml-auto text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border"
            style={{
              color: '#ff9966',
              background: 'rgba(255, 153, 0, 0.12)',
              borderColor: 'rgba(255, 153, 0, 0.35)',
            }}
          >
            T+1
          </span>
        </div>

        {/* Probability & Ring */}
        <div className="flex justify-between items-center my-3">
          <div>
            <span className="block text-[9.5px] font-mono text-[#6b8594] uppercase tracking-wider">
              MODEL PROBABILITY
            </span>
            <strong className="block text-[28px] font-mono text-[#ffb15e] font-bold leading-tight mt-0.5">
              {probPercent}%
            </strong>
          </div>

          <div
            className="w-12 h-12 rounded-full border-2 flex items-center justify-center font-mono font-bold text-[14px] text-[#ffb15e]"
            style={{
              borderColor: '#ff9900',
              boxShadow: '0 0 14px rgba(255, 153, 0, 0.3)',
              background: 'rgba(255, 153, 0, 0.06)',
            }}
          >
            {probPercent}
          </div>
        </div>

        {/* Meter */}
        <div className="w-full h-1 bg-[#263745] rounded-full overflow-hidden mb-3">
          <span
            className="block h-full transition-all duration-700"
            style={{
              width: `${probPercent}%`,
              background: '#ff9900',
              boxShadow: '0 0 10px #ff9900',
            }}
          />
        </div>
      </div>

      {/* Mini Stats */}
      <div className="space-y-1.5 border-t pt-2.5 text-[11px]" style={{ borderColor: 'var(--color-slate-border)' }}>
        <div className="flex justify-between items-center">
          <span style={{ color: 'var(--color-text-muted)' }}>Confidence:</span>
          <b className="text-emerald-400 font-mono font-bold">{confidenceLabel} (92%)</b>
        </div>
        <div className="flex justify-between items-center">
          <span style={{ color: 'var(--color-text-muted)' }}>Current Observed State:</span>
          <b style={{ color: 'var(--color-text-primary)' }}>{currentStage}</b>
        </div>
      </div>
    </div>
  );
}
