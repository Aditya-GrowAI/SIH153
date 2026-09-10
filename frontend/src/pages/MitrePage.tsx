import { useState } from 'react';
import { Shield, Target, Search, Filter } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { mockForecast } from '../mock-data/overview';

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
  'Impact',
];

export function MitrePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTactic, setSelectedTactic] = useState<string | null>(null);

  const trajectory = mockForecast.trajectory.filter((t) => t.mitreTactic);
  const observedTactics = new Set(
    trajectory.filter((t) => t.status === 'observed' || t.status === 'current').map((t) => t.mitreTactic)
  );
  const predictedTactics = new Set(
    trajectory.filter((t) => t.status === 'predicted').map((t) => t.mitreTactic)
  );

  const filteredTrajectory = trajectory.filter((t) => {
    const matchesTactic = selectedTactic ? t.mitreTactic === selectedTactic : true;
    const matchesSearch =
      (t.mitreTechnique && t.mitreTechnique.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (t.mitreTechniqueId && t.mitreTechniqueId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (t.mitreTactic && t.mitreTactic.toLowerCase().includes(searchTerm.toLowerCase()));

    return matchesTactic && matchesSearch;
  });

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto pb-6">
      <PageHeader
        title="MITRE ATT&CK Matrix Navigation & Mapping"
        subtitle="Tactics, techniques, and procedures (TTPs) mapped in real-time across observed and predicted attack states."
        icon={Shield}
        badge="ATT&CK v15"
      />

      {/* Filter and Search controls */}
      <div
        className="glass-panel p-4 rounded-lg flex flex-col md:flex-row items-center justify-between gap-3"
        style={{
          background: 'var(--color-slate-surface)',
          borderColor: 'var(--color-slate-border)',
        }}
      >
        <div className="flex items-center gap-2">
          <Filter size={15} className="text-cyan-400" />
          <span className="text-[13px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Filter Tactic:
          </span>
          <button
            onClick={() => setSelectedTactic(null)}
            className="px-2.5 py-1 rounded text-[11px] font-medium border transition-all"
            style={{
              color: selectedTactic === null ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
              background: selectedTactic === null ? 'var(--color-slate-raised)' : 'transparent',
              borderColor: selectedTactic === null ? 'var(--color-now-accent)' : 'var(--color-slate-border)',
            }}
          >
            All Tactics
          </button>
        </div>

        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-md border text-[12px] w-full md:w-72"
          style={{
            background: 'var(--color-slate-base)',
            borderColor: 'var(--color-slate-border)',
          }}
        >
          <Search size={14} style={{ color: 'var(--color-text-muted)' }} />
          <input
            type="text"
            placeholder="Search technique ID (e.g., T1059, T1190)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent border-none outline-none text-[12px] w-full"
            style={{ color: 'var(--color-text-primary)' }}
          />
        </div>
      </div>

      {/* 14-Tactic Matrix Horizontal Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 lg:grid-cols-14 gap-2 overflow-x-auto pb-2">
        {ALL_TACTICS.map((tactic) => {
          const isObserved = observedTactics.has(tactic);
          const isPredicted = predictedTactics.has(tactic);
          const isSelected = selectedTactic === tactic;

          let bgColor = 'var(--color-slate-surface)';
          let borderColor = 'var(--color-slate-border)';
          let textColor = 'var(--color-text-muted)';
          let statusLabel = '';

          if (isObserved) {
            bgColor = 'rgba(244, 63, 94, 0.12)';
            borderColor = 'var(--color-risk-high)';
            textColor = 'var(--color-text-primary)';
            statusLabel = 'OBSERVED';
          } else if (isPredicted) {
            bgColor = 'rgba(245, 158, 11, 0.12)';
            borderColor = 'var(--color-risk-medium)';
            textColor = 'var(--color-text-primary)';
            statusLabel = 'PREDICTED';
          }

          return (
            <div
              key={tactic}
              onClick={() => setSelectedTactic(isSelected ? null : tactic)}
              className="p-3 rounded-lg cursor-pointer transition-all hover:scale-105 flex flex-col justify-between h-24 border text-center"
              style={{
                background: isSelected ? 'var(--color-slate-raised)' : bgColor,
                borderColor: isSelected ? 'var(--color-now-accent)' : borderColor,
                borderStyle: isPredicted && !isObserved ? 'dashed' : 'solid',
                boxShadow: isSelected ? '0 0 12px rgba(0, 242, 254, 0.3)' : 'none',
              }}
            >
              <span className="text-[10.5px] font-bold leading-tight" style={{ color: textColor }}>
                {tactic}
              </span>

              {statusLabel && (
                <span
                  className="text-[8.5px] font-mono font-bold px-1 py-0.5 rounded uppercase mt-auto"
                  style={{
                    background: isObserved ? 'rgba(244, 63, 94, 0.25)' : 'rgba(245, 158, 11, 0.25)',
                    color: isObserved ? 'var(--color-risk-high)' : 'var(--color-risk-medium)',
                  }}
                >
                  {statusLabel}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Technique Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        {/* Observed Techniques */}
        <div
          className="glass-panel p-5 rounded-lg"
          style={{
            background: 'var(--color-slate-surface)',
            borderColor: 'var(--color-slate-border)',
          }}
        >
          <h2 className="text-[15px] font-bold flex items-center gap-2 mb-4" style={{ color: 'var(--color-text-primary)' }}>
            <Shield size={18} className="text-rose-400" />
            Observed Active Techniques
          </h2>
          <div className="space-y-3">
            {filteredTrajectory
              .filter((t) => t.status === 'observed' || t.status === 'current')
              .map((step, i) => (
                <TechniqueCard key={i} step={step} color="var(--color-risk-high)" />
              ))}
          </div>
        </div>

        {/* Predicted Techniques */}
        <div
          className="glass-panel p-5 rounded-lg"
          style={{
            background: 'var(--color-slate-surface)',
            borderColor: 'var(--color-slate-border)',
          }}
        >
          <h2 className="text-[15px] font-bold flex items-center gap-2 mb-4" style={{ color: 'var(--color-text-primary)' }}>
            <Target size={18} className="text-amber-400" />
            Predicted Next-Hop Techniques
          </h2>
          <div className="space-y-3">
            {filteredTrajectory
              .filter((t) => t.status === 'predicted')
              .map((step, i) => (
                <TechniqueCard key={i} step={step} color="var(--color-risk-medium)" dashed />
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function TechniqueCard({ step, color, dashed = false }: { step: any; color: string; dashed?: boolean }) {
  return (
    <div
      className="p-4 rounded-lg flex flex-col gap-2 border transition-all hover:border-cyan-500/40"
      style={{
        background: 'var(--color-slate-base)',
        borderColor: 'var(--color-slate-border)',
        borderLeft: dashed ? `4px dashed ${color}` : `4px solid ${color}`,
      }}
    >
      <div className="flex justify-between items-center">
        <span className="text-[13px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
          {step.mitreTechnique}
        </span>
        <span
          className="text-mono font-mono text-[10.5px] px-2 py-0.5 rounded border"
          style={{
            background: 'var(--color-slate-surface)',
            borderColor: 'var(--color-slate-border)',
            color: 'var(--color-now-accent)',
          }}
        >
          {step.mitreTechniqueId}
        </span>
      </div>

      <div className="flex justify-between items-center text-[11.5px]">
        <span style={{ color: 'var(--color-text-muted)' }}>Tactic: {step.mitreTactic}</span>
        {step.probability && (
          <span className="font-mono font-bold text-amber-400">
            Likelihood: {Math.round(step.probability * 100)}%
          </span>
        )}
      </div>
    </div>
  );
}
