import { useState } from 'react';
import { Clock, ShieldAlert, Activity, Filter, Search, Zap } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { AttackProgression } from '../components/overview/AttackProgression';
import { mockForecast, mockAlerts } from '../mock-data/overview';
import { riskColors } from '../styles/tokens';

export function TimelinePage() {
  const [filter, setFilter] = useState<'ALL' | 'OBSERVED' | 'PREDICTED'>('ALL');
  const [search, setSearch] = useState('');

  const filteredAlerts = mockAlerts.filter((item) => {
    const matchesFilter =
      filter === 'ALL'
        ? true
        : filter === 'OBSERVED'
        ? item.status === 'observed'
        : item.status === 'predicted';

    const hostStr = item.host || '';
    const stageStr = item.stage || '';
    const msgStr = item.message || '';

    const matchesSearch =
      msgStr.toLowerCase().includes(search.toLowerCase()) ||
      hostStr.toLowerCase().includes(search.toLowerCase()) ||
      stageStr.toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto pb-6">
      <PageHeader
        title="Attack Timeline & Event Trajectory"
        subtitle="Chronological sequence of observed network anomalies, kill-chain transitions, and forecasted events."
        icon={Clock}
        badge="TEMPORAL LOG"
      />

      {/* Kill-Chain Progression Map */}
      <AttackProgression trajectory={mockForecast.trajectory} />

      {/* Filter and Search Bar */}
      <div
        className="glass-panel p-4 rounded-lg flex flex-col md:flex-row items-center justify-between gap-3 mt-6"
        style={{
          background: 'var(--color-slate-surface)',
          borderColor: 'var(--color-slate-border)',
        }}
      >
        <div className="flex items-center gap-2">
          <Filter size={15} style={{ color: 'var(--color-now-accent)' }} />
          <span className="text-[13px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Timeline Filter:
          </span>
          <div
            className="flex items-center p-0.5 rounded-md border text-[11px] font-medium"
            style={{
              background: 'var(--color-slate-base)',
              borderColor: 'var(--color-slate-border)',
            }}
          >
            {(['ALL', 'OBSERVED', 'PREDICTED'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="px-3 py-1.5 rounded transition-all"
                style={{
                  color: filter === f ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                  background: filter === f ? 'var(--color-slate-raised)' : 'transparent',
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-md border text-[12px] w-full md:w-64"
          style={{
            background: 'var(--color-slate-base)',
            borderColor: 'var(--color-slate-border)',
          }}
        >
          <Search size={14} style={{ color: 'var(--color-text-muted)' }} />
          <input
            type="text"
            placeholder="Search host, event, or stage..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none outline-none text-[12px] w-full"
            style={{ color: 'var(--color-text-primary)' }}
          />
        </div>
      </div>

      {/* Timeline Events Feed */}
      <div
        className="glass-panel p-6 rounded-lg"
        style={{
          background: 'var(--color-slate-surface)',
          borderColor: 'var(--color-slate-border)',
        }}
      >
        <h2 className="text-[15px] font-bold mb-6 flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
          <Zap size={16} className="text-cyan-400" /> Chronological Event Log
        </h2>

        <div className="relative border-l ml-4 md:ml-6 pl-6 space-y-6" style={{ borderColor: 'var(--color-slate-border)' }}>
          {filteredAlerts.map((evt) => {
            const isPredicted = evt.status === 'predicted';
            const Icon = isPredicted ? Clock : evt.severity === 'high' ? ShieldAlert : Activity;
            const color = riskColors[evt.severity as keyof typeof riskColors] || riskColors.normal;

            return (
              <div key={evt.id} className="relative group">
                {/* Glowing Node Dot */}
                <div
                  className="absolute -left-[37px] w-6 h-6 rounded-full flex items-center justify-center transition-all group-hover:scale-110"
                  style={{
                    background: 'var(--color-slate-surface)',
                    border: `2px ${isPredicted ? 'dashed' : 'solid'} ${color}`,
                    boxShadow: `0 0 10px ${color}44`,
                  }}
                >
                  <Icon size={12} style={{ color: isPredicted ? 'var(--color-text-muted)' : color }} />
                </div>

                {/* Content Card */}
                <div
                  className="flex flex-col gap-2 p-4 rounded-lg border transition-all duration-200 hover:border-cyan-500/50"
                  style={{
                    background: isPredicted ? 'var(--color-slate-base)' : 'var(--color-slate-raised)',
                    borderColor: 'var(--color-slate-border)',
                    opacity: isPredicted ? 0.9 : 1,
                  }}
                >
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[13.5px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
                        {evt.message}
                      </span>
                      {isPredicted && (
                        <span
                          className="text-[9px] font-mono font-semibold px-2 py-0.5 rounded border uppercase"
                          style={{
                            background: 'rgba(245, 158, 11, 0.12)',
                            color: 'var(--color-amber-accent)',
                            borderColor: 'rgba(245, 158, 11, 0.25)',
                          }}
                        >
                          FORECASTED
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-mono text-tabular" style={{ color: 'var(--color-text-muted)' }}>
                      {new Date(evt.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 mt-1 text-[11.5px]">
                    {evt.host && (
                      <span
                        className="px-2 py-0.5 rounded font-mono font-medium border"
                        style={{
                          background: 'var(--color-slate-surface)',
                          borderColor: 'var(--color-slate-border)',
                          color: 'var(--color-now-accent)',
                        }}
                      >
                        {evt.host}
                      </span>
                    )}

                    {evt.stage && (
                      <span
                        className="px-2 py-0.5 rounded font-medium border"
                        style={{
                          background: `${color}15`,
                          borderColor: `${color}40`,
                          color,
                        }}
                      >
                        Stage: {evt.stage}
                      </span>
                    )}

                    {evt.probability && (
                      <span className="font-mono text-tabular text-emerald-400">
                        Probability: {Math.round(evt.probability * 100)}%
                      </span>
                    )}

                    <button
                      onClick={() => window.alert(`Initiating isolation for ${evt.host || 'host'}...`)}
                      className="ml-auto text-[10.5px] font-medium px-2 py-0.5 rounded border hover:bg-rose-500/20 text-rose-400 transition-colors cursor-pointer"
                      style={{ borderColor: 'rgba(244, 63, 94, 0.3)' }}
                    >
                      Isolate Host
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredAlerts.length === 0 && (
            <div className="py-8 text-center text-[12.5px]" style={{ color: 'var(--color-text-muted)' }}>
              No timeline events match the selected search or filter.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
