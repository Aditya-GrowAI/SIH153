import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import type { NetworkState } from '../../types';
import { riskColors, type RiskLevel } from '../../styles/tokens';

interface NetworkMiniGraphProps {
  network: NetworkState;
}

/**
 * Compact network context preview — hero element #4.
 * Rendered as a simple SVG force-layout sketch, not a full interactive graph.
 * Click to go to /graph for the full experience.
 */
export function NetworkMiniGraph({ network }: NetworkMiniGraphProps) {
  const navigate = useNavigate();

  // Simple circular layout for the mini graph
  const layout = useMemo(() => {
    const nodes = network.nodes;
    const cx = 140;
    const cy = 90;
    const rx = 100;
    const ry = 60;

    return nodes.map((node, i) => {
      const angle = (2 * Math.PI * i) / nodes.length - Math.PI / 2;
      return {
        ...node,
        x: cx + rx * Math.cos(angle),
        y: cy + ry * Math.sin(angle),
      };
    });
  }, [network.nodes]);

  const nodeMap = useMemo(() => {
    const map = new Map<string, { x: number; y: number }>();
    layout.forEach((n) => map.set(n.id, { x: n.x, y: n.y }));
    return map;
  }, [layout]);

  return (
    <div
      className="p-3 rounded-sm cursor-pointer transition-colors"
      style={{ background: 'var(--color-slate-surface)' }}
      onClick={() => navigate('/graph')}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigate('/graph')}
      aria-label="Network context — click to open full graph"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-[12px] font-medium" style={{ color: 'var(--color-text-secondary)' }}>
          Network context
        </span>
        <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
          {network.nodes.length} hosts · {network.suspiciousFlows} suspicious
        </span>
      </div>

      <svg viewBox="0 0 280 180" className="w-full" style={{ maxHeight: 160 }}>
        {/* Edges */}
        {network.edges.map((edge) => {
          const src = nodeMap.get(edge.source);
          const tgt = nodeMap.get(edge.target);
          if (!src || !tgt) return null;
          return (
            <line
              key={edge.id}
              x1={src.x}
              y1={src.y}
              x2={tgt.x}
              y2={tgt.y}
              stroke={edge.suspicious ? riskColors.high : 'var(--color-slate-border)'}
              strokeWidth={edge.suspicious ? 1.5 : 0.8}
              strokeDasharray={edge.suspicious ? '4 2' : 'none'}
              opacity={edge.suspicious ? 0.6 : 0.3}
            />
          );
        })}

        {/* Nodes */}
        {layout.map((node) => {
          const color = riskColors[node.riskLevel as RiskLevel] || riskColors.normal;
          const r = node.riskLevel === 'high' || node.riskLevel === 'critical' ? 10 : 7;

          return (
            <g key={node.id}>
              <circle
                cx={node.x}
                cy={node.y}
                r={r}
                fill={`${color}22`}
                stroke={color}
                strokeWidth={node.predictedStage ? 1.5 : 1}
                strokeDasharray={node.predictedStage ? '3 2' : 'none'}
              />
              <text
                x={node.x}
                y={node.y + r + 10}
                textAnchor="middle"
                fill="var(--color-text-muted)"
                fontSize={8}
                fontFamily="Inter, system-ui, sans-serif"
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
