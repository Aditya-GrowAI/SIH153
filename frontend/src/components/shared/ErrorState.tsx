import { AlertCircle, RefreshCw, Play } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  onDemoMode?: () => void;
}

export function ErrorState({ title, message, onRetry, onDemoMode }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
      <AlertCircle
        size={32}
        className="mb-3"
        style={{ color: 'var(--color-risk-medium)' }}
      />
      {title && (
        <h3 className="text-subhead mb-1" style={{ color: 'var(--color-text-primary)' }}>
          {title}
        </h3>
      )}
      <p className="text-body mb-4" style={{ color: 'var(--color-text-muted)', maxWidth: 360 }}>
        {message}
      </p>
      <div className="flex gap-2">
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-1.5 px-3 py-1.5 text-caption rounded transition-colors"
            style={{
              background: 'var(--color-slate-raised)',
              border: '1px solid var(--color-slate-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <RefreshCw size={13} />
            Retry
          </button>
        )}
        {onDemoMode && (
          <button
            onClick={onDemoMode}
            className="flex items-center gap-1.5 px-3 py-1.5 text-caption rounded transition-colors"
            style={{
              background: 'var(--color-slate-raised)',
              border: '1px solid var(--color-slate-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <Play size={13} />
            Demo mode
          </button>
        )}
      </div>
    </div>
  );
}
