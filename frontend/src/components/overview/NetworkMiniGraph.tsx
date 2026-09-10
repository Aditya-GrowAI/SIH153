import { useNavigate } from 'react-router-dom';
import type { NetworkState } from '../../types';
import { Network, ExternalLink } from 'lucide-react';

interface NetworkMiniGraphProps {
  network: NetworkState;
}

export function NetworkMiniGraph({ network }: NetworkMiniGraphProps) {
  const navigate = useNavigate();

  return (
    <div
      className="glass-panel p-4 rounded-lg cursor-pointer transition-all duration-200 group h-full flex flex-col justify-between"
      onClick={() => navigate('/graph')}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigate('/graph')}
      aria-label="Network context — click to open full graph"
    >
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Network size={15} style={{ color: 'var(--color-now-accent)' }} />
            <div>
              <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#5d8192] block">
                NETWORK TOPOLOGY CONTEXT
              </span>
              <h2 className="text-[14px] font-bold text-[#d9edf4] mt-0.5">
                Live inter-host traffic graph
              </h2>
            </div>
          </div>
          <span className="text-[10px] font-mono text-[#5c7b8b]">
            {network.nodes.length} HOSTS · <b className="text-rose-400">47 ALERTS</b>
          </span>
        </div>
      </div>

      {/* Animated SVG Network Map from design */}
      <div className="relative flex items-center justify-center p-2 rounded-md border my-2 bg-[#07121c]/60 border-[#1e3343]">
        <svg viewBox="0 0 340 220" className="w-full h-[200px]" role="img">
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Links */}
          <g className="network-links">
            <path d="M48 61 L153 38 L280 72 L265 168 L170 188 L68 153 Z" fill="none" stroke="#224454" strokeWidth="1" />
            <path d="M153 38 L170 188 M48 61 L68 153 M280 72 L170 188" fill="none" stroke="#224454" strokeWidth="1" />
            <path
              d="M153 38 L265 168 L68 153"
              fill="none"
              stroke="#ff3366"
              strokeWidth="1.5"
              strokeDasharray="5 4"
              className="risk-link"
            />
            {/* Animated Packets */}
            <circle r="3" fill="#00f2fe" style={{ filter: 'drop-shadow(0 0 5px #00f2fe)' }}>
              <animateMotion dur="2.8s" repeatCount="indefinite" path="M153 38 L265 168" />
            </circle>
            <circle r="3" fill="#00f2fe" style={{ filter: 'drop-shadow(0 0 5px #00f2fe)' }}>
              <animateMotion dur="3.4s" repeatCount="indefinite" path="M68 153 L153 38" />
            </circle>
          </g>

          {/* Nodes */}
          <g className="network-nodes font-mono text-[10px]">
            <g>
              <circle cx="48" cy="61" r="11" fill="#0d202c" stroke="#79a5b6" strokeWidth="1.4" />
              <text x="48" y="88" fill="#7695a5" textAnchor="middle">FW-01</text>
            </g>
            <g>
              <circle cx="153" cy="38" r="11" fill="#0d202c" stroke="#ff9900" strokeWidth="1.4" />
              <text x="153" y="23" fill="#7695a5" textAnchor="middle">Host-01</text>
            </g>
            <g>
              <circle cx="280" cy="72" r="11" fill="#0d202c" stroke="#79a5b6" strokeWidth="1.4" />
              <text x="280" y="99" fill="#7695a5" textAnchor="middle">Host-02</text>
            </g>
            {/* Compromised Host-23 with halo radar */}
            <g className="compromised">
              <circle cx="265" cy="168" r="15" fill="#0d202c" stroke="#ff3366" strokeWidth="2" style={{ filter: 'drop-shadow(0 0 8px #ff3366)' }} />
              <circle cx="265" cy="168" r="23" fill="none" stroke="#ff3366" strokeWidth="1" opacity="0.6" className="pulse-dot" />
              <text x="265" y="202" fill="#ff6b63" textAnchor="middle" fontWeight="bold">Host-23</text>
            </g>
            <g>
              <circle cx="170" cy="188" r="11" fill="#0d202c" stroke="#79a5b6" strokeWidth="1.4" />
              <text x="170" y="215" fill="#7695a5" textAnchor="middle">Server-01</text>
            </g>
            <g>
              <circle cx="68" cy="153" r="11" fill="#0d202c" stroke="#ff9900" strokeWidth="1.4" />
              <text x="68" y="181" fill="#7695a5" textAnchor="middle">DB-01</text>
            </g>
          </g>
        </svg>
      </div>

      {/* Legend & Trigger */}
      <div className="flex items-center justify-between pt-1 text-[10px] font-mono text-[#668392]">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00f2fe]" /> Normal
          </span>
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ff9900]" /> Watchlist
          </span>
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ff3366]" /> Compromised
          </span>
        </div>

        <div className="flex items-center gap-1 text-cyan-400 font-semibold group-hover:underline">
          <span>Full Graph</span>
          <ExternalLink size={12} />
        </div>
      </div>
    </div>
  );
}
