import { AlertTriangle, RefreshCw, Play } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  onDemoMode?: () => void;
}

export function ErrorState({ title, message, onRetry, onDemoMode }: ErrorStateProps) {
  return (
    <div
      className="glass-panel p-8 rounded-xl border flex flex-col items-center justify-center text-center max-w-[480px] mx-auto my-12"
      style={{
        background: 'var(--color-slate-surface)',
        borderColor: 'rgba(244, 63, 94, 0.3)',
      }}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 border"
        style={{
          background: 'rgba(244, 63, 94, 0.12)',
          borderColor: 'rgba(244, 63, 94, 0.3)',
        }}
      >
        <AlertTriangle size={24} className="text-rose-400" />
      </div>

      <h3 className="text-[16px] font-bold mb-1.5" style={{ color: 'var(--color-text-primary)' }}>
        {title || 'Telemetry Stream Disrupted'}
      </h3>

      <p className="text-[12.5px] mb-5 leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
        {message}
      </p>

      <div className="flex items-center gap-3">
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] font-medium rounded-md border transition-all hover:opacity-80"
            style={{
              background: 'var(--color-slate-raised)',
              borderColor: 'var(--color-slate-border)',
              color: 'var(--color-text-primary)',
            }}
          >
            <RefreshCw size={13} />
            Retry Connection
          </button>
        )}
        {onDemoMode && (
          <button
            onClick={onDemoMode}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] font-medium rounded-md border transition-all hover:opacity-80"
            style={{
              background: 'rgba(0, 242, 254, 0.12)',
              borderColor: 'rgba(0, 242, 254, 0.3)',
              color: 'var(--color-now-accent)',
            }}
          >
            <Play size={13} />
            Switch to Demo Mode
          </button>
        )}
      </div>
    </div>
  );
}
