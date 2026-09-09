import { useState, useRef } from 'react';
import type { TrajectoryStep } from '../../types';
import { riskColors } from '../../styles/tokens';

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
      className="p-5 rounded-sm"
      style={{
        background: 'var(--color-slate-surface)',
        borderTop: '2px solid var(--color-now-accent)',
      }}
    >
      <h2 className="text-subhead mb-4" style={{ color: 'var(--color-text-primary)' }}>
        Attack forecast
      </h2>

      {/* Timeline container */}
      <div
        ref={containerRef}
        className="relative flex items-center gap-0 overflow-x-auto py-6 px-2"
        role="list"
        aria-label="Attack progression timeline"
      >
        {trajectory.map((step, idx) => {
          const isObserved = step.status === 'observed';
          const isCurrent = step.status === 'current';
          const isPredicted = step.status === 'predicted';
          const isLast = idx === trajectory.length - 1;

          // Node radius and colors
          const nodeSize = isCurrent ? 36 : 28;
          const nodeColor = isCurrent
            ? 'var(--color-now-accent)'
            : isObserved
              ? 'var(--color-observed)'
              : riskColors[step.probability > 0.7 ? 'high' : step.probability > 0.4 ? 'medium' : 'low'];

          return (
            <div key={idx} className="flex items-center shrink-0" role="listitem">
              {/* Node */}
              <div
                className="relative flex flex-col items-center cursor-pointer"
                onMouseEnter={(e) => {
                  setHoveredStep(idx);
                  const rect = e.currentTarget.getBoundingClientRect();
                  const containerRect = containerRef.current?.getBoundingClientRect();
                  if (containerRect) {
                    setTooltipPos({
                      x: rect.left - containerRect.left + rect.width / 2,
                      y: rect.top - containerRect.top - 8,
                    });
                  }
                }}
                onMouseLeave={() => setHoveredStep(null)}
                style={{ minWidth: 80 }}
              >
                {/* Time label */}
                <span
                  className="text-[10px] mb-1.5 font-medium"
                  style={{ color: isCurrent ? 'var(--color-now-accent)' : 'var(--color-text-muted)' }}
                >
                  {isCurrent ? 'NOW' : step.step > 0 ? `T+${step.step}` : `T${step.step}`}
                </span>

                {/* Circle node */}
                <div
                  className="flex items-center justify-center rounded-full transition-all duration-200"
                  style={{
                    width: nodeSize,
                    height: nodeSize,
                    border: isPredicted
                      ? `2px dashed ${nodeColor}`
                      : `2px solid ${nodeColor}`,
                    background: isPredicted
                      ? 'transparent'
                      : isCurrent
                        ? 'transparent'
                        : `${nodeColor}22`,
                    boxShadow: isCurrent ? `0 0 12px ${nodeColor}40` : 'none',
                    opacity: isPredicted ? 0.7 : 1,
                  }}
                >
                  {isCurrent && (
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ background: 'var(--color-now-accent)' }}
                    />
                  )}
                  {isPredicted && (
                    <span
                      className="text-[9px] font-semibold"
                      style={{ color: nodeColor }}
                    >
                      {Math.round(step.probability * 100)}
                    </span>
                  )}
                </div>

                {/* Stage label */}
                <span
                  className="text-[11px] mt-1.5 text-center leading-tight max-w-[76px]"
                  style={{
                    color: isCurrent ? 'var(--color-text-primary)' : isPredicted ? 'var(--color-text-muted)' : 'var(--color-text-secondary)',
                    fontWeight: isCurrent ? 600 : 400,
                  }}
                >
                  {step.stage}
                </span>

                {/* Probability for predicted steps */}
                {isPredicted && (
                  <span
                    className="text-[9px] mt-0.5"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    {Math.round(step.probability * 100)}%
                  </span>
                )}
              </div>

              {/* Connecting line */}
              {!isLast && (
                <div
                  className="shrink-0"
                  style={{
                    width: 32,
                    height: 2,
                    marginTop: -18,
                    borderTop: idx >= currentIdx
                      ? '2px dashed var(--color-slate-border)'
                      : '2px solid var(--color-observed)',
                    opacity: idx >= currentIdx ? 0.5 : 0.8,
                  }}
                />
              )}
            </div>
          );
        })}

        {/* Tooltip */}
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
      className="absolute z-20 px-3 py-2 rounded shadow-lg pointer-events-none"
      style={{
        left: x,
        top: y,
        transform: 'translate(-50%, -100%)',
        background: 'var(--color-slate-raised)',
        border: '1px solid var(--color-slate-border)',
        minWidth: 160,
      }}
    >
      <div className="text-[12px] font-medium mb-1" style={{ color: 'var(--color-text-primary)' }}>
        {step.stage}
      </div>
      <div className="flex flex-col gap-0.5">
        <TooltipRow label="Probability" value={`${Math.round(step.probability * 100)}%`} />
        <TooltipRow label="Confidence" value={`${Math.round(step.confidence * 100)}%`} />
        {step.mitreTechniqueId && (
          <TooltipRow
            label="ATT&CK"
            value={step.mitreTechniqueId}
            mono
          />
        )}
        {step.mitreTechnique && (
          <TooltipRow label="Technique" value={step.mitreTechnique} />
        )}
        <TooltipRow
          label="Status"
          value={step.status === 'current' ? 'Current' : step.status === 'observed' ? 'Observed' : 'Predicted'}
        />
      </div>
    </div>
  );
}

function TooltipRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-3 text-[11px]">
      <span style={{ color: 'var(--color-text-muted)' }}>{label}</span>
      <span
        className={mono ? 'text-tabular' : ''}
        style={{ color: 'var(--color-text-secondary)' }}
      >
        {value}
      </span>
    </div>
  );
}
