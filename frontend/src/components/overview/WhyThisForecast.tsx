import {
  ArrowUpRight,
  ArrowRight,
  Network,
  Radio,
  Waypoints,
  TriangleAlert,
} from 'lucide-react';
import type { EvidenceItem } from '../../types';
import { riskColors } from '../../styles/tokens';

interface WhyThisForecastProps {
  evidence: EvidenceItem[];
}

const signalIcons: Record<string, React.ComponentType<{ size?: number }>> = {
  traffic: ArrowUpRight,
  connection: Waypoints,
  port: Radio,
  relationship: Network,
  frequency: ArrowRight,
  anomaly: TriangleAlert,
};

export function WhyThisForecast({ evidence }: WhyThisForecastProps) {
  // Already sorted by impactScore descending
  const sorted = [...evidence].sort((a, b) => b.impactScore - a.impactScore);

  return (
    <div
      className="p-4 rounded-sm"
      style={{ background: 'var(--color-slate-surface)' }}
    >
      <h3 className="text-[13px] font-medium mb-3" style={{ color: 'var(--color-text-secondary)' }}>
        Why this forecast?
      </h3>

      <div className="flex flex-col gap-2">
        {sorted.map((item) => {
          const Icon = signalIcons[item.signalType] || ArrowRight;
          const barColor = item.impact === 'high'
            ? riskColors.high
            : item.impact === 'medium'
              ? riskColors.medium
              : riskColors.low;

          return (
            <div key={item.id} className="flex items-start gap-2">
              {/* Signal icon */}
              <span className="mt-0.5 shrink-0" style={{ color: barColor }}>
                <Icon size={13} />
              </span>

              {/* Description + bar */}
              <div className="flex-1 min-w-0">
                <p className="text-[12px] leading-snug mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                  {item.description}
                </p>
                {/* Impact bar — length carries the ranking */}
                <div
                  className="h-[3px] rounded-full"
                  style={{
                    width: `${item.impactScore}%`,
                    background: barColor,
                    opacity: 0.7,
                  }}
                />
              </div>

              {/* Impact label */}
              <span
                className="text-[10px] mt-0.5 shrink-0"
                style={{ color: 'var(--color-text-muted)' }}
              >
                {item.impact}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
