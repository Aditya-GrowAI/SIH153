import { mockForecast } from '../mock-data/overview';
import { riskColors } from '../styles/tokens';
import { Shield, Target } from 'lucide-react';

const ALL_TACTICS = [
  'Reconnaissance',
  'Resource Development',
  'Initial Access',
  'Execution',
  'Persistence',
  'Privilege Escalation',
  'Defense Evasion',
  'Credential Access',
  'Discovery',
  'Lateral Movement',
  'Collection',
  'Command and Control',
  'Exfiltration',
  'Impact'
];

export function MitrePage() {
  const trajectory = mockForecast.trajectory.filter(t => t.mitreTactic);
  const observedTactics = new Set(trajectory.filter(t => t.status === 'observed' || t.status === 'current').map(t => t.mitreTactic));
  const predictedTactics = new Set(trajectory.filter(t => t.status === 'predicted').map(t => t.mitreTactic));

  return (
    <div className="p-4 space-y-4 max-w-[1400px] mx-auto">
      <div className="mb-4">
        <h1 className="text-[18px] font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          MITRE ATT&CK Mapping
        </h1>
        <p className="text-[13px]" style={{ color: 'var(--color-text-muted)' }}>
          Observed and predicted tactics mapped to the ATT&CK framework.
        </p>
      </div>

      <div className="grid grid-cols-7 gap-2 overflow-x-auto pb-4">
        {ALL_TACTICS.map((tactic) => {
          const isObserved = observedTactics.has(tactic);
          const isPredicted = predictedTactics.has(tactic);
          
          let bgColor = 'var(--color-slate-surface)';
          let borderColor = 'var(--color-slate-border)';
          let textColor = 'var(--color-text-muted)';
          
          if (isObserved) {
            bgColor = `${riskColors.high}15`;
            borderColor = riskColors.high;
            textColor = 'var(--color-text-primary)';
          } else if (isPredicted) {
            bgColor = 'var(--color-slate-surface)';
            borderColor = riskColors.medium;
            textColor = 'var(--color-text-secondary)';
          }

          return (
            <div 
              key={tactic} 
              className="p-3 flex flex-col gap-2 rounded-sm text-center min-w-[120px]"
              style={{ background: bgColor, border: `1px solid ${borderColor}`, borderStyle: isPredicted && !isObserved ? 'dashed' : 'solid' }}
            >
              <span className="text-[11px] font-medium leading-tight" style={{ color: textColor }}>{tactic}</span>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-4 mt-8">
        <div>
          <h2 className="text-[14px] font-medium flex items-center gap-2 mb-4" style={{ color: 'var(--color-text-primary)' }}>
            <Shield size={16} style={{ color: riskColors.high }} />
            Observed Techniques
          </h2>
          <div className="space-y-2">
            {trajectory.filter(t => t.status === 'observed' || t.status === 'current').map((step, i) => (
              <TechniqueCard key={i} step={step} color={riskColors.high} />
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-[14px] font-medium flex items-center gap-2 mb-4" style={{ color: 'var(--color-text-secondary)' }}>
            <Target size={16} style={{ color: riskColors.medium }} />
            Predicted Techniques
          </h2>
          <div className="space-y-2">
            {trajectory.filter(t => t.status === 'predicted').map((step, i) => (
              <TechniqueCard key={i} step={step} color={riskColors.medium} dashed />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function TechniqueCard({ step, color, dashed = false }: { step: any, color: string, dashed?: boolean }) {
  return (
    <div className="p-3 rounded-sm flex flex-col gap-1" style={{ background: 'var(--color-slate-surface)', borderLeft: dashed ? `2px dashed ${color}` : `2px solid ${color}` }}>
      <div className="flex justify-between items-center">
        <span className="text-[12px] font-medium" style={{ color: 'var(--color-text-primary)' }}>{step.mitreTechnique}</span>
        <span className="text-tabular text-[11px] px-1.5 py-0.5 rounded-sm" style={{ background: 'var(--color-slate-raised)', border: '1px solid var(--color-slate-border)', color: 'var(--color-text-secondary)' }}>
          {step.mitreTechniqueId}
        </span>
      </div>
      <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>{step.mitreTactic}</span>
    </div>
  );
}
