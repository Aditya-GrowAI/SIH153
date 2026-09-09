import { useCallback } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MarkerType,
} from '@xyflow/react';
import type { Node, Edge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { NetworkState } from '../../types';
import { riskColors, type RiskLevel } from '../../styles/tokens';

interface NetworkGraphProps {
  network: NetworkState;
  onNodeSelect?: (nodeId: string | null) => void;
}

export function NetworkGraph({ network, onNodeSelect }: NetworkGraphProps) {
  // Convert our mock network nodes into React Flow nodes
  const initialNodes: Node[] = network.nodes.map((node, i) => {
    const angle = (2 * Math.PI * i) / network.nodes.length - Math.PI / 2;
    const cx = 400;
    const cy = 300;
    const rx = 250;
    const ry = 150;
    
    return {
      id: node.id,
      position: {
        x: cx + rx * Math.cos(angle),
        y: cy + ry * Math.sin(angle),
      },
      data: { 
        label: node.label,
        riskLevel: node.riskLevel,
        type: node.type,
        ip: node.ip,
        predictedStage: node.predictedStage,
        currentStage: node.currentStage
      },
      style: {
        background: 'var(--color-slate-surface)',
        color: 'var(--color-text-primary)',
        border: `1px solid ${riskColors[node.riskLevel as RiskLevel] || 'var(--color-slate-border)'}`,
        borderRadius: '8px',
        padding: '10px 15px',
        fontSize: '12px',
        boxShadow: node.predictedStage ? `0 0 10px ${riskColors[node.riskLevel as RiskLevel]}40` : 'none',
      },
    };
  });

  // Convert our mock network edges into React Flow edges
  const initialEdges: Edge[] = network.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    animated: edge.suspicious,
    style: {
      stroke: edge.suspicious ? riskColors.high : 'var(--color-slate-border)',
      strokeWidth: edge.suspicious ? 2 : 1,
    },
    markerEnd: {
      type: MarkerType.ArrowClosed,
      color: edge.suspicious ? riskColors.high : 'var(--color-slate-border)',
    },
  }));

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    if (onNodeSelect) {
      onNodeSelect(node.id);
    }
  }, [onNodeSelect]);

  const onPaneClick = useCallback(() => {
    if (onNodeSelect) {
      onNodeSelect(null);
    }
  }, [onNodeSelect]);

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        fitView
        colorMode="dark"
        minZoom={0.5}
        maxZoom={2}
      >
        <Background color="var(--color-slate-border)" gap={24} />
        <Controls />
      </ReactFlow>
    </div>
  );
}
