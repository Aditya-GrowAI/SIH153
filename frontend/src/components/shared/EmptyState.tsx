import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  message: string;
  icon?: React.ReactNode;
}

export function EmptyState({ message, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-10 px-6 text-center">
      <span className="mb-3" style={{ color: 'var(--color-text-muted)' }}>
        {icon || <Inbox size={28} />}
      </span>
      <p className="text-body" style={{ color: 'var(--color-text-muted)', maxWidth: 340 }}>
        {message}
      </p>
    </div>
  );
}
