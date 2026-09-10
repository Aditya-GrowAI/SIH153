import { useState, useRef } from 'react';
import type { TrajectoryStep } from '../../types';
import { riskColors } from '../../styles/tokens';
import { Shield, Radio, ChevronRight } from 'lucide-react';

interface AttackProgressionProps {
  trajectory: TrajectoryStep[];
}

export function AttackProgression({ trajectory }: AttackProgressionProps) {
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const currentIdx = trajectory.findIndex((t) => t.status === 'current');

  return (
    <div
      className="glass-panel p-5 rounded-lg transition-all duration-200 relative overflow-hidden"
      style={{
        borderTop: '2px solid var(--color-now-accent)',
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Shield size={16} style={{ color: 'var(--color-now-accent)' }} />
          <h2 className="text-subhead font-bold tracking-wide" style={{ color: 'var(--color-text-primary)' }}>
            ATTACK KILL-CHAIN PROGRESSION FORECAST
          </h2>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--color-observed)' }} />
            <span style={{ color: 'var(--color-text-muted)' }}>Observed Stages</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full pulse-dot" style={{ background: 'var(--color-now-accent)' }} />
            <span style={{ color: 'var(--color-now-accent)' }}>Current (NOW)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full border border-dashed" style={{ borderColor: 'var(--color-danger)' }} />
            <span style={{ color: 'var(--color-text-muted)' }}>AI Forecast (T+N)</span>
          </div>
        </div>
      </div>

      {/* Timeline container */}
      <div
        ref={containerRef}
        className="relative flex items-center justify-between overflow-x-auto py-5 px-3 min-h-[130px]"
        role="list"
        aria-label="Attack progression timeline"
      >
        {trajectory.map((step, idx) => {
          const isObserved = step.status === 'observed';
          const isCurrent = step.status === 'current';
          const isPredicted = step.status === 'predicted';
          const isLast = idx === trajectory.length - 1;

          // Node size and colors
          const nodeSize = isCurrent ? 42 : 34;
          const nodeColor = isCurrent
            ? 'var(--color-now-accent)'
            : isObserved
              ? 'var(--color-observed)'
              : riskColors[step.probability > 0.7 ? 'high' : step.probability > 0.4 ? 'medium' : 'low'];

          return (
            <div key={idx} className="flex items-center flex-1 shrink-0 relative" role="listitem">
              {/* Node Column */}
              <div
                className="relative flex flex-col items-center cursor-pointer group z-10"
                onMouseEnter={(e) => {
                  setHoveredStep(idx);
                  const rect = e.currentTarget.getBoundingClientRect();
                  const containerRect = containerRef.current?.getBoundingClientRect();
                  if (containerRect) {
                    setTooltipPos({
                      x: rect.left - containerRect.left + rect.width / 2,
                      y: rect.top - containerRect.top - 10,
                    });
                  }
                }}
                onMouseLeave={() => setHoveredStep(null)}
                style={{ minWidth: 95 }}
              >
                {/* Time Badge */}
                <span
                  className="text-[10px] mb-2 font-mono font-bold px-2 py-0.5 rounded-full transition-colors"
                  style={{
                    color: isCurrent ? '#000' : isPredicted ? nodeColor : 'var(--color-text-muted)',
                    background: isCurrent
                      ? 'var(--color-now-accent)'
                      : isPredicted
                        ? `${nodeColor}18`
                        : 'var(--color-slate-raised)',
                    boxShadow: isCurrent ? '0 0 10px var(--color-now-accent)' : 'none',
                  }}
                >
                  {isCurrent ? 'NOW' : step.step > 0 ? `T+${step.step}` : `T${step.step}`}
                </span>

                {/* Circle Node */}
                <div
                  className="flex items-center justify-center rounded-full transition-all duration-300 relative"
                  style={{
                    width: nodeSize,
                    height: nodeSize,
                    border: isPredicted
                      ? `2px dashed ${nodeColor}`
                      : `2px solid ${nodeColor}`,
                    background: isCurrent
                      ? 'rgba(0, 242, 254, 0.15)'
                      : isPredicted
                        ? `${nodeColor}15`
                        : 'var(--color-slate-raised)',
                    boxShadow: isCurrent
                      ? '0 0 16px rgba(0, 242, 254, 0.6), inset 0 0 8px rgba(0, 242, 254, 0.4)'
                      : isPredicted && step.probability > 0.6
                        ? `0 0 10px ${nodeColor}30`
                        : 'none',
                  }}
                >
                  {isCurrent && (
                    <Radio size={18} style={{ color: 'var(--color-now-accent)' }} className="pulse-dot" />
                  )}
                  {isPredicted && (
                    <span
                      className="text-[11px] font-mono font-black"
                      style={{ color: nodeColor }}
                    >
                      {Math.round(step.probability * 100)}%
                    </span>
                  )}
                  {isObserved && (
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ background: 'var(--color-observed)' }}
                    />
                  )}
                </div>

                {/* Stage Name */}
                <span
                  className="text-[11.5px] mt-2 text-center leading-tight font-medium max-w-[90px] transition-colors"
                  style={{
                    color: isCurrent
                      ? 'var(--color-now-accent)'
                      : isPredicted
                        ? 'var(--color-text-primary)'
                        : 'var(--color-text-secondary)',
                    fontWeight: isCurrent ? 700 : 500,
                  }}
                >
                  {step.stage}
                </span>

                {/* ATT&CK Technique ID Pill */}
                {step.mitreTechniqueId && (
                  <span
                    className="text-[9px] font-mono mt-1 px-1.5 py-0.2 rounded border"
                    style={{
                      background: 'var(--color-slate-base)',
                      borderColor: 'var(--color-slate-border)',
                      color: 'var(--color-text-muted)',
                    }}
                  >
                    {step.mitreTechniqueId}
                  </span>
                )}
              </div>

              {/* Connecting Pipe / Arrow */}
              {!isLast && (
                <div
                  className="flex-1 flex items-center justify-center -mx-2 -mt-7 relative z-0"
                >
                  <div
                    className="w-full h-0.5 transition-all"
                    style={{
                      borderTop: idx >= currentIdx
                        ? '2px dashed rgba(244, 63, 94, 0.6)'
                        : '2px solid var(--color-slate-border)',
                    }}
                  />
                  <ChevronRight
                    size={13}
                    className="shrink-0 -ml-2"
                    style={{
                      color: idx >= currentIdx ? 'var(--color-danger)' : 'var(--color-slate-border)',
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}

        {/* Floating Tooltip */}
        {hoveredStep !== null && (
          <StepTooltip
            step={trajectory[hoveredStep]}
            x={tooltipPos.x}
            y={tooltipPos.y}
          />
        )}
      </div>
    </div>
  );
}

function StepTooltip({ step, x, y }: { step: TrajectoryStep; x: number; y: number }) {
  return (
    <div
      className="absolute z-30 px-3.5 py-2.5 rounded-lg shadow-2xl pointer-events-none transition-all duration-150 glass-panel"
      style={{
        left: x,
        top: y,
        transform: 'translate(-50%, -100%)',
        minWidth: 190,
        borderColor: 'var(--color-now-accent)',
      }}
    >
      <div className="text-[12.5px] font-bold pb-1.5 mb-1.5 border-b flex items-center justify-between" style={{ borderColor: 'var(--color-slate-border)', color: 'var(--color-text-primary)' }}>
        <span>{step.stage}</span>
        <span className="text-[9px] font-mono uppercase px-1 rounded" style={{ background: 'var(--color-slate-raised)', color: 'var(--color-now-accent)' }}>
          {step.status}
        </span>
      </div>
      <div className="flex flex-col gap-1 text-[11px]">
        <TooltipRow label="Probability" value={`${Math.round(step.probability * 100)}%`} highlight />
        <TooltipRow label="Model Confidence" value={`${Math.round(step.confidence * 100)}%`} />
        {step.mitreTechniqueId && (
          <TooltipRow label="MITRE ATT&CK" value={step.mitreTechniqueId} mono />
        )}
        {step.mitreTechnique && (
          <TooltipRow label="Technique" value={step.mitreTechnique} />
        )}
      </div>
    </div>
  );
}

function TooltipRow({ label, value, mono, highlight }: { label: string; value: string; mono?: boolean; highlight?: boolean }) {
  return (
    <div className="flex justify-between gap-3 items-center">
      <span style={{ color: 'var(--color-text-muted)' }}>{label}</span>
      <span
        className={`${mono ? 'font-mono' : ''} ${highlight ? 'font-bold' : 'font-medium'}`}
        style={{ color: highlight ? 'var(--color-now-accent)' : 'var(--color-text-secondary)' }}
      >
        {value}
      </span>
    </div>
  );
}
