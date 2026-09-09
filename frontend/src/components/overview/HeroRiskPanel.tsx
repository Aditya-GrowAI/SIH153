import { useMemo } from 'react';
import type { RiskLevel } from '../../types';
import { riskColors } from '../../styles/tokens';

interface HeroRiskPanelProps {
  riskScore: number;
  riskLevel: RiskLevel;
  confidence: number;
  forecastHorizon: number;
  leadTimeSeconds: number;
}

export function HeroRiskPanel({
  riskScore,
  riskLevel,
  confidence,
  forecastHorizon,
  leadTimeSeconds,
}: HeroRiskPanelProps) {
  const riskColor = riskColors[riskLevel];
  const leadTime = formatLeadTime(leadTimeSeconds);

  // SVG arc for the radial gauge
  const arc = useMemo(() => {
    const startAngle = -225;
    const endAngle = 45;
    const sweep = ((endAngle - startAngle) * riskScore) / 100;
    const radius = 62;
    const cx = 80;
    const cy = 80;
    return {
      bg: describeArc(cx, cy, radius, startAngle, endAngle),
      fill: describeArc(cx, cy, radius, startAngle, startAngle + sweep),
    };
  }, [riskScore]);

  return (
    <div
      className="flex items-center gap-6 p-5 rounded-sm"
      style={{
        background: 'var(--color-slate-surface)',
        borderLeft: `2px solid ${riskColor}`,
      }}
    >
      {/* Radial gauge */}
      <div className="relative shrink-0" style={{ width: 160, height: 160 }}>
        <svg viewBox="0 0 160 160" className="w-full h-full">
          {/* Background arc */}
          <path
            d={arc.bg}
            fill="none"
            stroke="var(--color-slate-border)"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Risk fill arc */}
          <path
            d={arc.fill}
            fill="none"
            stroke={riskColor}
            strokeWidth="6"
            strokeLinecap="round"
            style={{
              filter: riskScore > 70 ? `drop-shadow(0 0 4px ${riskColor})` : 'none',
            }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-display leading-none" style={{ color: riskColor, fontSize: 38 }}>
            {riskScore}
          </span>
          <span className="text-caption mt-0.5" style={{ color: 'var(--color-text-muted)', fontSize: 11 }}>
            risk score
          </span>
        </div>
      </div>

      {/* Metrics */}
      <div className="flex flex-col gap-3 min-w-0">
        <div>
          <span
            className="text-[13px] font-medium"
            style={{ color: riskColor }}
          >
            {riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1)} risk
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-2">
          <MetricRow label="Prediction confidence" value={`${Math.round(confidence * 100)}%`} />
          <MetricRow label="Forecast horizon" value={`${forecastHorizon} windows`} />
          <MetricRow label="Lead time" value={leadTime} />
        </div>
      </div>
    </div>
  );
}

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
        {label}
      </span>
      <span className="text-[15px] font-semibold" style={{ color: 'var(--color-text-primary)' }}>
        {value}
      </span>
    </div>
  );
}

function formatLeadTime(seconds: number): string {
  if (seconds <= 0) return '—';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s.toString().padStart(2, '0')}s`;
}

/** Describe an SVG arc path between two angles in degrees */
function describeArc(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const startRad = (startDeg * Math.PI) / 180;
  const endRad = (endDeg * Math.PI) / 180;
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`;
}
