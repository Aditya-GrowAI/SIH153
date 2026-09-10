import { BrainCircuit, SlidersHorizontal, Zap } from 'lucide-react';
import type { EvidenceItem } from '../../types';

interface WhyThisForecastProps {
  evidence: EvidenceItem[];
}

export function WhyThisForecast({ evidence }: WhyThisForecastProps) {
  const sorted = [...evidence].sort((a, b) => b.impactScore - a.impactScore);

  return (
    <div className="glass-panel p-4 rounded-lg transition-all">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <BrainCircuit size={15} style={{ color: 'var(--color-cyan-accent)' }} />
          <div>
            <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#5d8192] block">
              MODEL EXPLAINABILITY / SHAP ATTRIBUTION
            </span>
            <h2 className="text-[14px] font-bold text-[#d9edf4] mt-0.5">
              Top contributing features & signals
            </h2>
          </div>
        </div>
        <SlidersHorizontal size={15} className="text-slate-400" />
      </div>

      <div className="space-y-3 mt-4">
        {sorted.map((item) => {
          const tone =
            item.impact === 'high' ? 'crimson' : item.impact === 'medium' ? 'amber' : 'cyan';

          const toneColor =
            tone === 'crimson' ? '#ff5b66' : tone === 'amber' ? '#ffb15e' : '#00f2fe';

          return (
            <div key={item.id} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11.5px]">
                <div className="flex items-center gap-2">
                  <span
                    className="w-5 h-5 rounded flex items-center justify-center shrink-0"
                    style={{
                      background: `${toneColor}18`,
                      color: toneColor,
                    }}
                  >
                    <Zap size={11} />
                  </span>
                  <span className="font-medium" style={{ color: 'var(--color-text-primary)' }}>
                    {item.description}
                  </span>
                </div>

                <small
                  className="font-mono font-bold uppercase text-[9.5px]"
                  style={{ color: toneColor }}
                >
                  {item.impact}
                </small>
              </div>

              <div
                className="w-full h-1 bg-[#1b3441] rounded-full overflow-hidden ml-7"
                style={{ width: 'calc(100% - 28px)' }}
              >
                <span
                  className="block h-full transition-all duration-500 rounded-full"
                  style={{
                    width: `${item.impactScore}%`,
                    background: toneColor,
                    boxShadow: `0 0 8px ${toneColor}88`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
