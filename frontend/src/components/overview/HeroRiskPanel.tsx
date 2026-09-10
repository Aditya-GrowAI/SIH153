import { AlertTriangle } from 'lucide-react';
import type { RiskLevel } from '../../types';

interface HeroRiskPanelProps {
  riskScore: number;
  riskLevel: RiskLevel;
  confidence: number;
  forecastHorizon: number;
  leadTimeSeconds: number;
}

export function HeroRiskPanel({
  riskScore,
  confidence,
  forecastHorizon,
  leadTimeSeconds,
}: HeroRiskPanelProps) {
  const leadTime = formatLeadTime(leadTimeSeconds);
  const strokeDash = Math.round((riskScore / 100) * 280);

  return (
    <div
      className="glass-panel p-5 rounded-lg flex flex-col md:flex-row items-center justify-between gap-6 transition-all relative overflow-hidden"
      style={{
        borderLeft: '4px solid #ff3366',
      }}
    >
      {/* Background cyber ambient glow */}
      <div
        className="absolute -right-10 -bottom-10 w-48 h-48 rounded-full pointer-events-none opacity-20 blur-3xl"
        style={{ background: '#ff3366' }}
      />

      {/* Radial gauge from user design */}
      <div className="flex items-center gap-5">
        <div className="relative shrink-0" style={{ width: 150, height: 150 }}>
          <svg viewBox="0 0 180 180" className="w-full h-full transform rotate-[145deg]">
            <circle
              cx="90"
              cy="90"
              r="75"
              fill="none"
              stroke="#ff3366"
              strokeWidth="2.5"
              strokeDasharray="12 20"
              opacity="0.25"
              style={{ filter: 'drop-shadow(0 0 8px #ff3366)' }}
            />
            <circle
              cx="90"
              cy="90"
              r="67"
              fill="none"
              stroke="#152b39"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray="300 420"
            />
            <circle
              cx="90"
              cy="90"
              r="67"
              fill="none"
              stroke="#ff5a35"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={`${strokeDash} 420`}
              style={{
                filter: 'drop-shadow(0 0 10px #ff3366)',
                transition: 'stroke-dasharray 0.8s ease-in-out',
              }}
            />
          </svg>

          {/* Center score label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span
              className="text-[9px] font-mono tracking-widest uppercase font-bold"
              style={{ color: '#718c9c' }}
            >
              THREAT SCORE
            </span>
            <strong
              className="text-[44px] font-black leading-none font-mono"
              style={{
                color: '#ff714d',
                textShadow: '0 0 18px rgba(255, 51, 102, 0.7)',
              }}
            >
              {riskScore}
            </strong>
            <span
              className="text-[10px] font-mono font-bold uppercase mt-1 tracking-wider"
              style={{ color: '#ff9966' }}
            >
              HIGH RISK
            </span>
          </div>
        </div>

        {/* Severity details */}
        <div className="flex flex-col gap-1.5 max-w-[240px]">
          <div className="flex items-center gap-2" style={{ color: '#ff6d55' }}>
            <AlertTriangle size={16} />
            <span className="text-[14px] font-bold tracking-wide uppercase">
              Elevated Attack Likelihood
            </span>
          </div>
          <p className="text-[11.5px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            AI predictive model flags high-probability attack progression across active subnets.
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span
              className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase"
              style={{
                background: 'rgba(255, 51, 102, 0.15)',
                color: '#ff6b63',
                border: '1px solid rgba(255, 51, 102, 0.35)',
              }}
            >
              ATTENTION REQUIRED
            </span>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div
        className="grid grid-cols-3 gap-3 w-full md:w-auto border-t md:border-t-0 md:border-l pt-3 md:pt-0 md:pl-5"
        style={{ borderColor: 'var(--color-slate-border)' }}
      >
        <div className="flex flex-col">
          <span className="text-[9.5px] font-mono uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
            Prediction Confidence
          </span>
          <strong className="text-[18px] font-mono font-bold mt-0.5" style={{ color: 'var(--color-text-primary)' }}>
            {Math.round(confidence * 100)}%
          </strong>
          <em className="text-[9.5px] font-mono not-italic mt-0.5" style={{ color: '#00dca0' }}>
            +4.2% (Calibrated)
          </em>
        </div>

        <div className="flex flex-col">
          <span className="text-[9.5px] font-mono uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
            Forecast Horizon
          </span>
          <strong className="text-[18px] font-mono font-bold mt-0.5" style={{ color: 'var(--color-text-primary)' }}>
            {forecastHorizon} Windows
          </strong>
          <em className="text-[9.5px] font-mono not-italic mt-0.5" style={{ color: 'var(--color-now-accent)' }}>
            Temporal Model
          </em>
        </div>

        <div className="flex flex-col">
          <span className="text-[9.5px] font-mono uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
            Estimated Lead Time
          </span>
          <strong className="text-[18px] font-mono font-bold mt-0.5" style={{ color: 'var(--color-text-primary)' }}>
            {leadTime}
          </strong>
          <em className="text-[9.5px] font-mono not-italic mt-0.5" style={{ color: '#ff9900' }}>
            Until Transition
          </em>
        </div>
      </div>
    </div>
  );
}

function formatLeadTime(seconds: number): string {
  if (seconds <= 0) return '—';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s.toString().padStart(2, '0')}s`;
}
