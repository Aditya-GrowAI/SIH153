import { AlertTriangle, Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';

interface DemoBannerProps {
  visible: boolean;
}

export function DemoBanner({ visible }: DemoBannerProps) {
  const { currentStep, totalSteps, demoState, isPlaying, nextStep, prevStep, goToStep, togglePlay } = useDemo();

  if (!visible) return null;

  return (
    <div
      className="flex items-center justify-between px-4 py-2 shrink-0 z-40 text-[12px] border-b"
      style={{
        background: 'linear-gradient(90deg, rgba(245, 158, 11, 0.12), rgba(0, 242, 254, 0.08))',
        borderColor: 'rgba(245, 158, 11, 0.25)',
      }}
    >
      <div className="flex items-center gap-3">
        <div
          className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[11px] px-2 py-0.5 rounded border"
          style={{
            background: 'rgba(245, 158, 11, 0.15)',
            borderColor: 'rgba(245, 158, 11, 0.3)',
            color: 'var(--color-amber-accent)',
          }}
        >
          <AlertTriangle size={13} />
          <span>Interactive Cyber Range Demo</span>
        </div>
        <div className="h-3 w-px" style={{ background: 'rgba(245, 158, 11, 0.3)' }} />
        <span className="font-medium" style={{ color: 'var(--color-text-primary)' }}>
          Scenario: <span className="text-cyan-400 font-bold">{demoState.label}</span>
        </span>
      </div>

      <div className="flex items-center gap-3">
        <span className="font-mono font-bold text-[11px] text-amber-400">
          STEP {currentStep} / {totalSteps}
        </span>

        <div className="flex items-center gap-1">
          <button
            onClick={() => goToStep(1)}
            className="p-1.5 hover:bg-white/10 rounded-md transition-colors border"
            style={{ borderColor: 'rgba(245, 158, 11, 0.2)', color: 'var(--color-amber-accent)' }}
            title="Reset Scenario"
          >
            <RotateCcw size={13} />
          </button>
          <button
            onClick={prevStep}
            disabled={currentStep === 1}
            className="p-1.5 hover:bg-white/10 rounded-md transition-colors border disabled:opacity-30"
            style={{ borderColor: 'rgba(245, 158, 11, 0.2)', color: 'var(--color-amber-accent)' }}
            title="Previous Step"
          >
            <SkipBack size={13} />
          </button>
          <button
            onClick={togglePlay}
            className="p-1.5 px-2 hover:bg-white/10 rounded-md transition-colors border flex items-center gap-1 font-bold text-[11px]"
            style={{
              background: isPlaying ? 'rgba(244, 63, 94, 0.15)' : 'rgba(16, 185, 129, 0.15)',
              borderColor: isPlaying ? 'var(--color-danger)' : 'var(--color-success)',
              color: isPlaying ? 'var(--color-danger)' : 'var(--color-success)',
            }}
            title={isPlaying ? 'Pause Simulation' : 'Play Simulation'}
          >
            {isPlaying ? <Pause size={13} /> : <Play size={13} />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            onClick={nextStep}
            disabled={currentStep === totalSteps}
            className="p-1.5 hover:bg-white/10 rounded-md transition-colors border disabled:opacity-30"
            style={{ borderColor: 'rgba(245, 158, 11, 0.2)', color: 'var(--color-amber-accent)' }}
            title="Next Step"
          >
            <SkipForward size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
