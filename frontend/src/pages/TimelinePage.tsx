import { AttackProgression } from '../components/overview/AttackProgression';
import { mockForecast, mockAlerts } from '../mock-data/overview';
import { riskColors } from '../styles/tokens';
import { ShieldAlert, Activity, Clock } from 'lucide-react';

export function TimelinePage() {
  return (
    <div className="p-4 space-y-4 max-w-[1000px] mx-auto">
      <div className="mb-4">
        <h1 className="text-[18px] font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Attack Timeline
        </h1>
        <p className="text-[13px]" style={{ color: 'var(--color-text-muted)' }}>
          Chronological view of observed activity and predicted progression.
        </p>
      </div>

      {/* Hero progression timeline from Phase 1 */}
      <AttackProgression trajectory={mockForecast.trajectory} />

      {/* Detailed events list */}
      <div className="mt-8">
        <h2 className="text-subhead mb-4 px-2" style={{ color: 'var(--color-text-primary)' }}>
          Timeline Events
        </h2>
        
        <div className="relative border-l ml-6 pl-6 pb-4 space-y-8" style={{ borderColor: 'var(--color-slate-border)' }}>
          {mockAlerts.map((alert) => {
            const isPredicted = alert.status === 'predicted';
            const Icon = isPredicted ? Clock : (alert.severity === 'high' ? ShieldAlert : Activity);
            const color = riskColors[alert.severity as keyof typeof riskColors] || riskColors.normal;

            return (
              <div key={alert.id} className="relative">
                {/* Timeline node */}
                <div 
                  className="absolute -left-[37px] w-6 h-6 rounded-full flex items-center justify-center bg-[var(--color-slate-surface)]"
                  style={{ border: `2px solid ${isPredicted ? 'var(--color-slate-border)' : color}`, borderStyle: isPredicted ? 'dashed' : 'solid' }}
                >
                  <Icon size={12} style={{ color: isPredicted ? 'var(--color-text-muted)' : color }} />
                </div>

                <div className="flex flex-col gap-1 bg-[var(--color-slate-surface)] p-4 rounded-sm" style={{ opacity: isPredicted ? 0.8 : 1 }}>
                  <div className="flex justify-between items-start">
                    <span className="text-[13px] font-medium" style={{ color: 'var(--color-text-primary)' }}>
                      {alert.message}
                    </span>
                    <span className="text-[11px] tabular-nums shrink-0 ml-4" style={{ color: 'var(--color-text-muted)' }}>
                      {new Date(alert.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-[11px] px-2 py-0.5 rounded-sm" style={{ background: 'var(--color-slate-raised)', color: 'var(--color-text-secondary)' }}>
                      {alert.host}
                    </span>
                    <span className="text-[11px]" style={{ color: isPredicted ? 'var(--color-text-muted)' : color }}>
                      {alert.stage}
                    </span>
                    {alert.probability && (
                      <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                        Prob: {Math.round(alert.probability * 100)}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
