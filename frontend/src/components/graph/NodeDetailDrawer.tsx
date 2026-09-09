import { X } from 'lucide-react';
import type { NetworkNode } from '../../types';
import { riskColors, type RiskLevel } from '../../styles/tokens';

interface NodeDetailDrawerProps {
  node: NetworkNode | null;
  onClose: () => void;
}

export function NodeDetailDrawer({ node, onClose }: NodeDetailDrawerProps) {
  if (!node) return null;

  const riskColor = riskColors[node.riskLevel as RiskLevel] || riskColors.normal;

  return (
    <div 
      className="absolute right-0 top-0 bottom-0 w-[320px] shadow-2xl p-5 flex flex-col z-10 overflow-y-auto"
      style={{ 
        background: 'var(--color-slate-surface)', 
        borderLeft: '1px solid var(--color-slate-border)',
        borderTop: `3px solid ${riskColor}`
      }}
    >
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-[16px] font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            {node.label}
          </h2>
          <span className="text-[12px] font-mono mt-1 block" style={{ color: 'var(--color-text-muted)' }}>
            {node.ip}
          </span>
        </div>
        <button 
          onClick={onClose}
          className="p-1 rounded-sm hover:bg-white/5 transition-colors"
          style={{ color: 'var(--color-text-muted)' }}
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {/* Risk Status */}
        <div className="flex justify-between items-baseline pb-3" style={{ borderBottom: '1px solid var(--color-slate-border)' }}>
          <span className="text-[12px]" style={{ color: 'var(--color-text-muted)' }}>Risk Level</span>
          <span className="text-[13px] font-medium px-2 py-0.5 rounded-sm uppercase tracking-wide" style={{ background: `${riskColor}22`, color: riskColor }}>
            {node.riskLevel}
          </span>
        </div>

        {/* Current Stage */}
        <div className="flex justify-between items-baseline pb-3" style={{ borderBottom: '1px solid var(--color-slate-border)' }}>
          <span className="text-[12px]" style={{ color: 'var(--color-text-muted)' }}>Current Stage</span>
          <span className="text-[13px]" style={{ color: 'var(--color-text-secondary)' }}>
            {node.currentStage}
          </span>
        </div>

        {/* Predicted Stage (if any) */}
        {node.predictedStage && (
          <div className="flex flex-col gap-1.5 pb-3" style={{ borderBottom: '1px solid var(--color-slate-border)' }}>
            <span className="text-[12px]" style={{ color: 'var(--color-text-muted)' }}>Likely Next Stage</span>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: riskColors.high }} />
              <span className="text-[14px] font-medium" style={{ color: 'var(--color-text-primary)' }}>
                {node.predictedStage}
              </span>
            </div>
          </div>
        )}

        {/* Network Metrics */}
        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="flex flex-col gap-1">
            <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>Active Connections</span>
            <span className="text-[15px] font-medium" style={{ color: 'var(--color-text-primary)' }}>{node.connections}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>New Connections (5m)</span>
            <span className="text-[15px] font-medium" style={{ color: node.newConnections > 0 ? riskColors.medium : 'var(--color-text-primary)' }}>
              {node.newConnections}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
