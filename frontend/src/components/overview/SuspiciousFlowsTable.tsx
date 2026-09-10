import { Server, ArrowRight } from 'lucide-react';

interface FlowRecord {
  origin: string;
  sourceIp: string;
  destIp: string;
  protocol: string;
  risk: 'HIGH' | 'MEDIUM' | 'LOW';
  rate: string;
}

const flows: FlowRecord[] = [
  { origin: 'Host-23', sourceIp: '10.24.8.23', destIp: '10.24.8.11', protocol: '445 / SMB', risk: 'HIGH', rate: '2.4 MB/s' },
  { origin: 'Host-23', sourceIp: '10.24.8.23', destIp: '10.24.8.31', protocol: '3389 / RDP', risk: 'HIGH', rate: '890 KB/s' },
  { origin: 'Server-01', sourceIp: '10.24.8.06', destIp: '185.199.108.4', protocol: '443 / TLS', risk: 'MEDIUM', rate: '320 KB/s' },
  { origin: 'DB-01', sourceIp: '10.24.8.15', destIp: '10.24.8.23', protocol: '1433 / MSSQL', risk: 'HIGH', rate: '1.8 MB/s' },
];

export function SuspiciousFlowsTable() {
  return (
    <div className="glass-panel p-4 rounded-lg transition-all">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Server size={15} className="text-cyan-400" />
          <div>
            <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#5d8192] block">
              SUSPICIOUS NETWORK FLOWS
            </span>
            <h2 className="text-[14px] font-bold text-[#d9edf4] mt-0.5">
              Priority connection telemetry
            </h2>
          </div>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-[#00f2fe]/20 text-cyan-400">
          AUTO-REFRESH 5s
        </span>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[680px] border border-[#00f2fe]/15 rounded">
          {/* Header */}
          <div className="grid grid-cols-[1.2fr_1fr_1fr_1fr_0.8fr_0.8fr] gap-2 p-2.5 bg-[#00f2fe]/5 text-[#537384] text-[10px] font-mono uppercase tracking-wider font-bold">
            <span>ORIGIN</span>
            <span>SOURCE</span>
            <span>DESTINATION</span>
            <span>PROTOCOL</span>
            <span>RISK</span>
            <span>FLOW RATE</span>
          </div>

          {/* Rows */}
          <div className="divide-y divide-[#00f2fe]/10 text-[11.5px] font-mono">
            {flows.map((flow, i) => (
              <div
                key={i}
                className="grid grid-cols-[1.2fr_1fr_1fr_1fr_0.8fr_0.8fr] gap-2 p-2.5 items-center hover:bg-white/5 transition-colors text-[#91adba]"
              >
                <span className="flex items-center gap-1.5 text-[#d4e7ed] font-semibold">
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{
                      background: flow.risk === 'HIGH' ? '#ff3366' : '#ff9900',
                      boxShadow: `0 0 6px ${flow.risk === 'HIGH' ? '#ff3366' : '#ff9900'}`,
                    }}
                  />
                  {flow.origin}
                </span>

                <span>{flow.sourceIp}</span>

                <span className="flex items-center gap-1">
                  <ArrowRight size={11} className="text-[#537384]" />
                  {flow.destIp}
                </span>

                <span className="text-cyan-400 font-bold">{flow.protocol}</span>

                <span>
                  <span
                    className="text-[9.5px] font-mono font-bold px-2 py-0.5 rounded uppercase border"
                    style={{
                      color: flow.risk === 'HIGH' ? '#ff6b63' : '#ffb15e',
                      background: flow.risk === 'HIGH' ? 'rgba(255, 51, 102, 0.12)' : 'rgba(255, 153, 0, 0.12)',
                      borderColor: flow.risk === 'HIGH' ? 'rgba(255, 51, 102, 0.35)' : 'rgba(255, 153, 0, 0.35)',
                    }}
                  >
                    {flow.risk}
                  </span>
                </span>

                <span className="font-bold text-[#dceef4]">{flow.rate}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
