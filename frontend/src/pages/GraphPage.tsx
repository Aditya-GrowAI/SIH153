import { useState } from 'react';
import { GitBranch, Activity, ShieldAlert, Cpu, Server } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { NetworkGraph } from '../components/graph/NetworkGraph';
import { NodeDetailDrawer } from '../components/graph/NodeDetailDrawer';
import { mockNetwork } from '../mock-data/overview';
import type { NetworkNode } from '../types';

export function GraphPage() {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const selectedNode = selectedNodeId
    ? mockNetwork.nodes.find((n) => n.id === selectedNodeId) || null
    : null;

  const totalNodes = mockNetwork.nodes.length;
  const compromisedCount = mockNetwork.nodes.filter(n => n.riskLevel === 'high' || n.riskLevel === 'critical').length;
  const suspiciousEdges = mockNetwork.edges.filter(e => e.suspicious).length;

  return (
    <div className="flex flex-col h-[calc(100vh-65px)] max-w-[1800px] mx-auto pb-4">
      <PageHeader
        title="Network Topology & Traffic Graph"
        subtitle="Real-time GNN node embeddings, active subnet flows and inter-host communication."
        icon={GitBranch}
        badge="TEMPORAL GRAPH"
      />

      {/* Topology Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
        <div
          className="glass-panel p-3 rounded-lg flex items-center justify-between"
          style={{ background: 'var(--color-slate-surface)', borderColor: 'var(--color-slate-border)' }}
        >
          <div className="flex items-center gap-2.5">
            <Server size={18} className="text-cyan-400" />
            <div>
              <span className="text-[10px] uppercase font-bold block" style={{ color: 'var(--color-text-muted)' }}>Total Hosts</span>
              <span className="text-[16px] font-mono font-bold" style={{ color: 'var(--color-text-primary)' }}>{totalNodes} Monitored</span>
            </div>
          </div>
        </div>

        <div
          className="glass-panel p-3 rounded-lg flex items-center justify-between"
          style={{ background: 'var(--color-slate-surface)', borderColor: 'var(--color-slate-border)' }}
        >
          <div className="flex items-center gap-2.5">
            <ShieldAlert size={18} className="text-rose-400" />
            <div>
              <span className="text-[10px] uppercase font-bold block" style={{ color: 'var(--color-text-muted)' }}>High Threat Hosts</span>
              <span className="text-[16px] font-mono font-bold text-rose-400">{compromisedCount} Hosts</span>
            </div>
          </div>
        </div>

        <div
          className="glass-panel p-3 rounded-lg flex items-center justify-between"
          style={{ background: 'var(--color-slate-surface)', borderColor: 'var(--color-slate-border)' }}
        >
          <div className="flex items-center gap-2.5">
            <Activity size={18} className="text-amber-400" />
            <div>
              <span className="text-[10px] uppercase font-bold block" style={{ color: 'var(--color-text-muted)' }}>Anomalous Flows</span>
              <span className="text-[16px] font-mono font-bold text-amber-400">{suspiciousEdges} Edges</span>
            </div>
          </div>
        </div>

        <div
          className="glass-panel p-3 rounded-lg flex items-center justify-between"
          style={{ background: 'var(--color-slate-surface)', borderColor: 'var(--color-slate-border)' }}
        >
          <div className="flex items-center gap-2.5">
            <Cpu size={18} className="text-emerald-400" />
            <div>
              <span className="text-[10px] uppercase font-bold block" style={{ color: 'var(--color-text-muted)' }}>Graph GNN State</span>
              <span className="text-[16px] font-mono font-bold text-emerald-400">ACTIVE SYNCHRONIZED</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Graph Area */}
      <div
        className="relative flex-1 rounded-lg overflow-hidden glass-panel"
        style={{
          background: 'var(--color-slate-base)',
          border: '1px solid var(--color-slate-border)',
        }}
      >
        <NetworkGraph
          network={mockNetwork}
          onNodeSelect={setSelectedNodeId}
        />

        <NodeDetailDrawer
          node={selectedNode as NetworkNode}
          onClose={() => setSelectedNodeId(null)}
        />
      </div>
    </div>
  );
}
