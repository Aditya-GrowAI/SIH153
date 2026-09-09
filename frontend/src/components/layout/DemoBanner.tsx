import { AlertTriangle, Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';

interface DemoBannerProps {
  visible: boolean;
}

export function DemoBanner({ visible }: DemoBannerProps) {
  const { currentStep, totalSteps, demoState, isPlaying, nextStep, prevStep, goToStep, togglePlay } = useDemo();

  if (!visible) return null;

  return (
    <div className="flex items-center justify-between px-4 py-2 shrink-0 z-50 text-[12px]" style={{
      background: 'rgba(214, 180, 80, 0.08)',
      borderBottom: '1px solid rgba(214, 180, 80, 0.15)',
    }}>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 font-medium uppercase tracking-wide" style={{ color: 'hsl(45, 65%, 55%)' }}>
          <AlertTriangle size={14} />
          <span>Interactive Demo</span>
        </div>
        <div className="h-3 w-px" style={{ background: 'rgba(214, 180, 80, 0.3)' }} />
        <span style={{ color: 'var(--color-text-secondary)' }}>
          Scenario: {demoState.label}
        </span>
      </div>

      <div className="flex items-center gap-4">
        <span className="font-mono text-[11px]" style={{ color: 'hsl(45, 65%, 55%)' }}>
          STEP {currentStep}/{totalSteps}
        </span>
        
        <div className="flex items-center gap-1.5 text-[hsl(45,65%,55%)]">
          <button onClick={() => goToStep(1)} className="p-1 hover:bg-white/10 rounded-sm transition-colors" title="Reset">
            <RotateCcw size={14} />
          </button>
          <button onClick={prevStep} disabled={currentStep === 1} className="p-1 hover:bg-white/10 rounded-sm transition-colors disabled:opacity-30 disabled:hover:bg-transparent" title="Previous Step">
            <SkipBack size={14} />
          </button>
          <button onClick={togglePlay} className="p-1 hover:bg-white/10 rounded-sm transition-colors" title={isPlaying ? "Pause" : "Play Demo"}>
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <button onClick={nextStep} disabled={currentStep === totalSteps} className="p-1 hover:bg-white/10 rounded-sm transition-colors disabled:opacity-30 disabled:hover:bg-transparent" title="Next Step">
            <SkipForward size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
