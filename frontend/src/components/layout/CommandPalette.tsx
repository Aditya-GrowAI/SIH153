import { useState, useEffect, useRef } from 'react';
import {
  Search,
  X,
  LayoutDashboard,
  TrendingUp,
  Network,
  Clock,
  GitBranch,
  Brain,
  Shield,
  BarChart3,
  Database,
  Activity,
  Sliders,
  ArrowRight,
} from 'lucide-react';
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
    { id: 'overview', name: 'Dashboard Overview', description: 'Real-time threat score & kill-chain trajectory', icon: LayoutDashboard, path: '/' },
    { id: 'network', name: 'Live Network Telemetry', description: 'Host monitor, subnets and packet statistics', icon: Network, path: '/network' },
    { id: 'forecast', name: 'Attack Forecast', description: 'Multi-step lookahead & transition distribution', icon: TrendingUp, path: '/forecast' },
    { id: 'timeline', name: 'Attack Timeline', description: 'Chronological events and forecasted stages', icon: Clock, path: '/timeline' },
    { id: 'graph', name: 'Network Graph Topology', description: 'Interactive React Flow node graph & GNN states', icon: GitBranch, path: '/graph' },
    { id: 'explainability', name: 'Model Explainability (XAI)', description: 'SHAP feature importance & counterfactuals', icon: Brain, path: '/explainability' },
    { id: 'mitre', name: 'MITRE ATT&CK Matrix', description: '14-tactic framework mapping & techniques', icon: Shield, path: '/mitre' },
    { id: 'models', name: 'Model Evaluation', description: 'Architecture comparison, F1 scores & lead time', icon: BarChart3, path: '/models' },
    { id: 'datasets', name: 'Dataset Explorer', description: 'Corpus datasets (CTU-13, UNSW-NB15) schemas', icon: Database, path: '/datasets' },
    { id: 'system', name: 'System Health', description: 'Infrastructure metrics, CPU, memory & services', icon: Activity, path: '/system' },
    { id: 'settings', name: 'Application Settings', description: 'Theme mode, alert thresholds & demo mode', icon: Sliders, path: '/settings' },
  ];

  const filteredActions = actions.filter(
    (a) =>
      a.name.toLowerCase().includes(query.toLowerCase()) ||
      a.description.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-start justify-center pt-[12vh] px-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[640px] rounded-xl shadow-2xl flex flex-col overflow-hidden border glass-panel"
        style={{
          background: 'var(--color-slate-surface)',
          borderColor: 'var(--color-slate-border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div
          className="flex items-center px-4 py-3.5 border-b"
          style={{ borderColor: 'var(--color-slate-border)' }}
        >
          <Search size={18} style={{ color: 'var(--color-now-accent)' }} />
          <input
            ref={inputRef}
            className="flex-1 bg-transparent border-none outline-none px-3 text-[14.5px] font-medium"
            style={{ color: 'var(--color-text-primary)' }}
            placeholder="Search SOC command, host IP, or navigate to section..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter' && filteredActions.length > 0) handleSelect(filteredActions[0].path);
            }}
          />
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-white/10 text-[var(--color-text-muted)]"
          >
            <X size={16} />
          </button>
        </div>

        {/* Action List */}
        <div className="p-2 max-h-[360px] overflow-y-auto space-y-1">
          {filteredActions.length === 0 ? (
            <div className="px-4 py-10 text-center text-[13px]" style={{ color: 'var(--color-text-muted)' }}>
              No SOC command matching "{query}"
            </div>
          ) : (
            filteredActions.map((action, idx) => (
              <button
                key={action.id}
                onClick={() => handleSelect(action.path)}
                className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-all text-left group border border-transparent hover:border-[var(--color-slate-border)]"
                style={{
                  background: idx === 0 && query ? 'var(--color-slate-raised)' : 'transparent',
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center border"
                    style={{
                      background: 'var(--color-slate-raised)',
                      borderColor: 'var(--color-slate-border)',
                      color: 'var(--color-now-accent)',
                    }}
                  >
                    <action.icon size={16} />
                  </div>

                  <div>
                    <span className="text-[13px] font-bold block" style={{ color: 'var(--color-text-primary)' }}>
                      {action.name}
                    </span>
                    <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                      {action.description}
                    </span>
                  </div>
                </div>

                <ArrowRight
                  size={14}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-cyan-400 mr-1"
                />
              </button>
            ))
          )}
        </div>

        {/* Footer Shortcut Helper */}
        <div
          className="px-4 py-2.5 border-t flex items-center justify-between text-[11px]"
          style={{
            borderColor: 'var(--color-slate-border)',
            background: 'var(--color-slate-base)',
            color: 'var(--color-text-muted)',
          }}
        >
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-[var(--color-slate-raised)] border border-[var(--color-slate-border)] font-mono text-[10px]">
                ↵
              </kbd>{' '}
              to select
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-[var(--color-slate-raised)] border border-[var(--color-slate-border)] font-mono text-[10px]">
                esc
              </kbd>{' '}
              to close
            </span>
          </div>

          <span className="font-mono text-cyan-400">NETSENTINEL QUICK SEARCH</span>
        </div>
      </div>
    </div>
  );
}
