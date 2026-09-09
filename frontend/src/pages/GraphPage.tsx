import { useState } from 'react';
import { NetworkGraph } from '../components/graph/NetworkGraph';
import { NodeDetailDrawer } from '../components/graph/NodeDetailDrawer';
import { mockNetwork } from '../mock-data/overview';
import type { NetworkNode } from '../types';

export function GraphPage() {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const selectedNode = selectedNodeId 
    ? mockNetwork.nodes.find(n => n.id === selectedNodeId) || null 
    : null;

  return (
    <div className="flex flex-col h-[calc(100vh-80px)]">
      <div className="p-4 shrink-0">
        <h1 className="text-[18px] font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Network Graph
        </h1>
        <p className="text-[13px]" style={{ color: 'var(--color-text-muted)' }}>
          Interactive network graph with host relationships and traffic flows.
        </p>
      </div>

      <div className="relative flex-1 bg-black/20 m-4 mt-0 rounded-sm overflow-hidden" style={{ border: '1px solid var(--color-slate-border)' }}>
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
