interface LoadingSkeletonProps {
  /** Variant shapes for different content types */
  variant?: 'card' | 'chart' | 'timeline' | 'text' | 'metric';
  className?: string;
}

export function LoadingSkeleton({ variant = 'card', className = '' }: LoadingSkeletonProps) {
  switch (variant) {
    case 'metric':
      return (
        <div className={`p-4 ${className}`}>
          <div className="skeleton h-3 w-20 mb-3" />
          <div className="skeleton h-8 w-24 mb-2" />
          <div className="skeleton h-2.5 w-16" />
        </div>
      );
    case 'chart':
      return (
        <div className={`p-4 ${className}`}>
          <div className="skeleton h-3 w-28 mb-3" />
          <div className="skeleton w-full" style={{ height: 120 }} />
        </div>
      );
    case 'timeline':
      return (
        <div className={`p-4 ${className}`}>
          <div className="skeleton h-3 w-32 mb-4" />
          <div className="flex gap-3 items-center">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="skeleton rounded-full" style={{ width: 28, height: 28 }} />
                {i < 5 && <div className="skeleton h-0.5 w-6" />}
              </div>
            ))}
          </div>
        </div>
      );
    case 'text':
      return (
        <div className={`space-y-2 ${className}`}>
          <div className="skeleton h-3 w-full" />
          <div className="skeleton h-3 w-4/5" />
          <div className="skeleton h-3 w-3/5" />
        </div>
      );
    default:
      return (
        <div
          className={`p-4 rounded ${className}`}
          style={{ background: 'var(--color-slate-surface)' }}
        >
          <div className="skeleton h-3 w-28 mb-3" />
          <div className="skeleton h-5 w-20 mb-2" />
          <div className="skeleton h-2.5 w-full" />
        </div>
      );
  }
}
