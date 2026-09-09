import { X, ShieldAlert, Activity, Clock } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { riskColors } from '../../styles/tokens';

interface AlertDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AlertDrawer({ isOpen, onClose }: AlertDrawerProps) {
  const { demoState } = useDemo();
  
  if (!isOpen) return null;

  return (
    <div 
      className="absolute right-0 top-0 bottom-0 w-[350px] shadow-2xl flex flex-col z-50"
      style={{ 
        background: 'var(--color-slate-surface)', 
        borderLeft: '1px solid var(--color-slate-border)',
      }}
    >
      <div className="flex justify-between items-center p-4 border-b" style={{ borderColor: 'var(--color-slate-border)' }}>
        <h2 className="text-[16px] font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          System Alerts
        </h2>
        <button 
          onClick={onClose}
          className="p-1 rounded-sm hover:bg-white/5 transition-colors"
          style={{ color: 'var(--color-text-muted)' }}
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {demoState.alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 opacity-50">
            <Activity size={24} style={{ color: 'var(--color-text-muted)' }} />
            <span className="text-[13px]" style={{ color: 'var(--color-text-muted)' }}>No active alerts</span>
          </div>
        ) : (
          demoState.alerts.map((alert) => {
            const isPredicted = alert.status === 'predicted';
            const Icon = isPredicted ? Clock : (alert.severity === 'high' ? ShieldAlert : Activity);
            const color = riskColors[alert.severity as keyof typeof riskColors] || riskColors.normal;

            return (
              <div 
                key={alert.id} 
                className="p-3 rounded-sm border"
                style={{ 
                  background: isPredicted ? 'transparent' : `${color}15`,
                  borderColor: isPredicted ? 'var(--color-slate-border)' : `${color}40`,
                  borderStyle: isPredicted ? 'dashed' : 'solid'
                }}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    <Icon size={14} style={{ color }} />
                  </div>
                  <div className="flex-1 flex flex-col gap-1">
                    <div className="flex justify-between items-start">
                      <span className="text-[12px] font-medium leading-snug" style={{ color: 'var(--color-text-primary)' }}>
                        {alert.message}
                      </span>
                      <span className="text-[10px] tabular-nums shrink-0 ml-2" style={{ color: 'var(--color-text-muted)' }}>
                        {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] px-1.5 py-0.5 rounded-sm" style={{ background: 'var(--color-slate-raised)', color: 'var(--color-text-secondary)' }}>
                        {alert.host}
                      </span>
                      <span className="text-[10px] font-medium" style={{ color }}>
                        {alert.stage}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
