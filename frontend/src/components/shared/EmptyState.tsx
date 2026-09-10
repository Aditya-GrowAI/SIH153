import { ShieldCheck } from 'lucide-react';

interface EmptyStateProps {
  message: string;
  icon?: React.ReactNode;
  actionText?: string;
  onAction?: () => void;
}

export function EmptyState({ message, icon, actionText, onAction }: EmptyStateProps) {
  return (
    <div
      className="glass-panel p-8 rounded-xl border flex flex-col items-center justify-center text-center max-w-[420px] mx-auto my-10"
      style={{
        background: 'var(--color-slate-surface)',
        borderColor: 'var(--color-slate-border)',
      }}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center mb-3 border"
        style={{
          background: 'var(--color-slate-raised)',
          borderColor: 'var(--color-slate-border)',
          color: 'var(--color-now-accent)',
        }}
      >
        {icon || <ShieldCheck size={24} />}
      </div>

      <p className="text-[13px] leading-relaxed font-medium mb-4" style={{ color: 'var(--color-text-muted)' }}>
        {message}
      </p>

      {actionText && onAction && (
        <button
          onClick={onAction}
          className="px-3.5 py-1.5 text-[12px] font-bold rounded-md border text-black cursor-pointer"
          style={{
            background: 'var(--color-now-accent)',
            boxShadow: '0 0 10px rgba(0, 242, 254, 0.3)',
          }}
        >
          {actionText}
        </button>
      )}
    </div>
  );
}
