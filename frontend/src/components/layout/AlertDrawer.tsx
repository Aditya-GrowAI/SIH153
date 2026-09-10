import { X, ShieldAlert, Activity, Clock, Bell, CheckCircle2 } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm transition-opacity">
      <div
        className="w-full max-w-[380px] h-full shadow-2xl flex flex-col border-l animate-in slide-in-from-right duration-200"
        style={{
          background: 'var(--color-slate-surface)',
          borderColor: 'var(--color-slate-border)',
        }}
      >
        {/* Header */}
        <div
          className="flex justify-between items-center p-4 border-b shrink-0"
          style={{ borderColor: 'var(--color-slate-border)' }}
        >
          <div className="flex items-center gap-2">
            <Bell size={18} className="text-cyan-400" />
            <h2 className="text-[15px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
              SOC System Alerts
            </h2>
            <span
              className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded text-white"
              style={{ background: 'var(--color-danger)' }}
            >
              {demoState.alerts.length} Active
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-white/10 transition-colors"
            style={{ color: 'var(--color-text-muted)' }}
            aria-label="Close Alerts"
          >
            <X size={18} />
          </button>
        </div>

        {/* Alerts List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {demoState.alerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-2 text-center">
              <CheckCircle2 size={32} className="text-emerald-400" />
              <span className="text-[14px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
                All Subnets Secure
              </span>
              <span className="text-[12px]" style={{ color: 'var(--color-text-muted)' }}>
                No active threats or anomalous flows detected.
              </span>
            </div>
          ) : (
            demoState.alerts.map((alert) => {
              const isPredicted = alert.status === 'predicted';
              const Icon = isPredicted ? Clock : alert.severity === 'high' ? ShieldAlert : Activity;
              const color = riskColors[alert.severity as keyof typeof riskColors] || riskColors.normal;

              return (
                <div
                  key={alert.id}
                  className="p-3.5 rounded-lg border transition-all hover:scale-[1.01]"
                  style={{
                    background: isPredicted ? 'var(--color-slate-base)' : `${color}12`,
                    borderColor: isPredicted ? 'var(--color-slate-border)' : `${color}40`,
                    borderLeft: `4px ${isPredicted ? 'dashed' : 'solid'} ${color}`,
                  }}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 shrink-0">
                      <Icon size={15} style={{ color }} />
                    </div>
                    <div className="flex-1 flex flex-col gap-1">
                      <div className="flex justify-between items-start">
                        <span className="text-[12.5px] font-bold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
                          {alert.message}
                        </span>
                        <span className="text-[10px] font-mono tabular-nums shrink-0 ml-2" style={{ color: 'var(--color-text-muted)' }}>
                          {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <span
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded border"
                          style={{
                            background: 'var(--color-slate-raised)',
                            borderColor: 'var(--color-slate-border)',
                            color: 'var(--color-now-accent)',
                          }}
                        >
                          {alert.host}
                        </span>
                        <span
                          className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded"
                          style={{ background: `${color}20`, color }}
                        >
                          {alert.stage}
                        </span>
                        {isPredicted && (
                          <span className="text-[9px] font-mono text-amber-400 ml-auto">
                            FORECASTED
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
