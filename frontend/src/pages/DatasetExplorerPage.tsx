import { Database } from 'lucide-react';

export function DatasetExplorerPage() {
  return (
    <div className="p-4 space-y-4 max-w-[1200px] mx-auto">
      <div className="mb-4">
        <h1 className="text-[18px] font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Dataset Explorer
        </h1>
        <p className="text-[13px]" style={{ color: 'var(--color-text-muted)' }}>
          Inspect dataset composition, quality, and attack distributions used for training.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-5 rounded-sm" style={{ background: 'var(--color-slate-surface)' }}>
          <h2 className="text-[14px] font-medium flex items-center gap-2 mb-4" style={{ color: 'var(--color-text-secondary)' }}>
            <Database size={16} />
            CTU-13
          </h2>
          <div className="space-y-2 text-[12px]" style={{ color: 'var(--color-text-muted)' }}>
            <div className="flex justify-between"><span>Type:</span> <span style={{ color: 'var(--color-text-primary)' }}>Botnet traffic (13 scenarios)</span></div>
            <div className="flex justify-between"><span>Size:</span> <span style={{ color: 'var(--color-text-primary)' }}>~10 GB</span></div>
            <div className="flex justify-between"><span>Status:</span> <span style={{ color: 'var(--color-text-primary)' }}>Processed & Cached</span></div>
          </div>
        </div>

        <div className="p-5 rounded-sm" style={{ background: 'var(--color-slate-surface)' }}>
          <h2 className="text-[14px] font-medium flex items-center gap-2 mb-4" style={{ color: 'var(--color-text-secondary)' }}>
            <Database size={16} />
            UNSW-NB15
          </h2>
          <div className="space-y-2 text-[12px]" style={{ color: 'var(--color-text-muted)' }}>
            <div className="flex justify-between"><span>Type:</span> <span style={{ color: 'var(--color-text-primary)' }}>9 attack categories</span></div>
            <div className="flex justify-between"><span>Size:</span> <span style={{ color: 'var(--color-text-primary)' }}>~2 GB</span></div>
            <div className="flex justify-between"><span>Status:</span> <span style={{ color: 'var(--color-text-primary)' }}>Processed & Cached</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
