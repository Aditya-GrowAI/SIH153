import { useState, useEffect, useRef } from 'react';
import { Search, X, Monitor, Shield, Activity, BarChart2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    } else {
      setQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const actions = [
    { id: 'overview', name: 'Dashboard Overview', icon: Activity, path: '/' },
    { id: 'forecast', name: 'Attack Forecast', icon: BarChart2, path: '/forecast' },
    { id: 'graph', name: 'Network Graph', icon: Monitor, path: '/graph' },
    { id: 'mitre', name: 'MITRE ATT&CK Matrix', icon: Shield, path: '/mitre' },
  ];

  const filteredActions = actions.filter(a => a.name.toLowerCase().includes(query.toLowerCase()));

  const handleSelect = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-[100] flex items-start justify-center pt-[15vh]">
      <div 
        className="w-full max-w-[600px] rounded-md shadow-2xl flex flex-col overflow-hidden"
        style={{ background: 'var(--color-slate-surface)', border: '1px solid var(--color-slate-border)' }}
      >
        <div className="flex items-center px-4 py-3 border-b" style={{ borderColor: 'var(--color-slate-border)' }}>
          <Search size={18} style={{ color: 'var(--color-text-muted)' }} />
          <input 
            ref={inputRef}
            className="flex-1 bg-transparent border-none outline-none px-3 text-[14px]"
            style={{ color: 'var(--color-text-primary)' }}
            placeholder="Search hosts, IP addresses, or go to page..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter' && filteredActions.length > 0) handleSelect(filteredActions[0].path);
            }}
          />
          <button onClick={onClose} className="p-1 rounded-sm hover:bg-white/5 text-[var(--color-text-muted)]">
            <X size={16} />
          </button>
        </div>

        <div className="p-2 max-h-[300px] overflow-y-auto">
          {filteredActions.length === 0 ? (
            <div className="px-3 py-8 text-center text-[13px]" style={{ color: 'var(--color-text-muted)' }}>
              No results found for "{query}"
            </div>
          ) : (
            filteredActions.map((action, idx) => (
              <button
                key={action.id}
                onClick={() => handleSelect(action.path)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-sm hover:bg-white/5 transition-colors text-left"
                style={{ background: idx === 0 ? 'rgba(255,255,255,0.05)' : 'transparent' }}
              >
                <action.icon size={16} style={{ color: 'var(--color-text-muted)' }} />
                <span className="text-[13px]" style={{ color: 'var(--color-text-primary)' }}>{action.name}</span>
                <span className="ml-auto text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                  Jump to
                </span>
              </button>
            ))
          )}
        </div>
        
        <div className="px-4 py-2 border-t flex gap-4 text-[11px]" style={{ borderColor: 'var(--color-slate-border)', background: 'var(--color-slate-base)', color: 'var(--color-text-muted)' }}>
          <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 rounded bg-black/20 border border-[var(--color-slate-border)]">↵</kbd> to select</span>
          <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 rounded bg-black/20 border border-[var(--color-slate-border)]">esc</kbd> to close</span>
        </div>
      </div>
    </div>
  );
}
