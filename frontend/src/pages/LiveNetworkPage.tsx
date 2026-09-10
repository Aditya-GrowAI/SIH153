import { useState } from 'react';
import { Network, Server, Wifi, Terminal, Lock } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { mockNetwork } from '../mock-data/overview';
import { riskColors } from '../styles/tokens';

export function LiveNetworkPage() {
  const [selectedSubnet, setSelectedSubnet] = useState('ALL');

  const hosts = mockNetwork.nodes;

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto pb-6">
      <PageHeader
        title="Live Network Telemetry & Host Monitoring"
        subtitle="Real-time host monitoring, packet volume, open ports, and live threat status per subnet."
        icon={Network}
        badge="REAL-TIME"
      />

      {/* Subnet Filter Tabs */}
      <div
        className="glass-panel p-4 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
        style={{
          background: 'var(--color-slate-surface)',
          borderColor: 'var(--color-slate-border)',
        }}
      >
        <div className="flex items-center gap-2">
          <Wifi size={16} className="text-cyan-400" />
          <span className="text-[13px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Active Subnets:
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['ALL', '192.168.1.0/24 (DMZ)', '10.0.0.0/16 (Internal Core)', '172.16.0.0/12 (Servers)'].map((s) => (
            <button
              key={s}
              onClick={() => setSelectedSubnet(s)}
              className="px-3 py-1.5 rounded-md text-[11.5px] font-medium border transition-all"
              style={{
                color: selectedSubnet === s ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                background: selectedSubnet === s ? 'var(--color-slate-raised)' : 'transparent',
                borderColor: selectedSubnet === s ? 'var(--color-now-accent)' : 'var(--color-slate-border)',
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Live Hosts Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {hosts.map((host) => {
          const color = riskColors[host.riskLevel as keyof typeof riskColors] || riskColors.normal;
          const isHigh = host.riskLevel === 'high' || host.riskLevel === 'critical';

          return (
            <div
              key={host.id}
              className="glass-panel p-5 rounded-lg border flex flex-col justify-between transition-all hover:scale-[1.01]"
              style={{
                background: 'var(--color-slate-surface)',
                borderColor: isHigh ? color : 'var(--color-slate-border)',
                borderTop: `4px solid ${color}`,
                boxShadow: isHigh ? `0 0 14px ${color}33` : 'none',
              }}
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <Server size={18} style={{ color }} />
                    <h3 className="text-[14px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
                      {host.label}
                    </h3>
                  </div>
                  <span
                    className="text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase"
                    style={{
                      background: `${color}15`,
                      borderColor: `${color}30`,
                      color,
                    }}
                  >
                    {host.riskLevel}
                  </span>
                </div>

                <span className="text-[11.5px] font-mono block mb-3 text-cyan-400">
                  {host.ip}
                </span>

                <div className="space-y-1.5 text-[11.5px] border-t pt-3" style={{ borderColor: 'var(--color-slate-border)' }}>
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--color-text-muted)' }}>Current State:</span>
                    <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>{host.currentStage}</span>
                  </div>
                  {host.predictedStage && (
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--color-text-muted)' }}>Next Hop:</span>
                      <span className="font-semibold text-rose-400">{host.predictedStage}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--color-text-muted)' }}>Connections:</span>
                    <span className="font-mono font-bold" style={{ color: 'var(--color-text-primary)' }}>{host.connections} Active</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t flex gap-2" style={{ borderColor: 'var(--color-slate-border)' }}>
                <button
                  onClick={() => alert(`Opening live shell stream for ${host.ip}...`)}
                  className="flex-1 p-1.5 rounded text-[11px] font-medium flex items-center justify-center gap-1 border hover:bg-white/5 transition-colors"
                  style={{
                    color: 'var(--color-text-secondary)',
                    background: 'var(--color-slate-raised)',
                    borderColor: 'var(--color-slate-border)',
                  }}
                >
                  <Terminal size={12} /> Live Shell
                </button>
                <button
                  onClick={() => alert(`Isolating host ${host.ip}...`)}
                  className="p-1.5 px-2 rounded text-[11px] font-medium flex items-center justify-center gap-1 border hover:bg-rose-500/20 text-rose-400 transition-colors"
                  style={{ borderColor: 'rgba(244, 63, 94, 0.3)' }}
                  title="Isolate Host"
                >
                  <Lock size={12} /> Isolate
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
