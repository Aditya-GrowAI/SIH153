import { useState } from 'react';
import { Database, FileSpreadsheet, Download } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';

export function DatasetExplorerPage() {
  const [selectedDataset, setSelectedDataset] = useState('CTU-13');

  const datasets = [
    {
      id: 'CTU-13',
      title: 'CTU-13 Botnet Corpus',
      description: 'Botnet traffic captured at CTU University, Czech Republic, containing 13 scenarios with real botnet & normal traffic.',
      size: '9.8 GB',
      scenarios: '13 Scenarios',
      flowCount: '14,280,000 Flows',
      status: 'PROCESSED & CACHED',
      features: ['NetFlow v5', 'Src/Dst IP', 'Src/Dst Port', 'Packets', 'Bytes', 'State'],
    },
    {
      id: 'UNSW-NB15',
      title: 'UNSW-NB15 Benchmark',
      description: 'Created by IXIA PerfectStorm tool in the Cyber Range Lab of UNSW Canberra for generating modern attack activities.',
      size: '2.4 GB',
      scenarios: '9 Attack Families',
      flowCount: '2,540,044 Flows',
      status: 'PROCESSED & CACHED',
      features: ['Flow Duration', 'Proto', 'Service', 'Sload', 'Dload', 'Spkts', 'Dpkts'],
    },
    {
      id: 'CIC-IDS2017',
      title: 'CIC-IDS2017 Cyber Dataset',
      description: 'Canadian Institute for Cybersecurity dataset covering benign and common malware attack profiles.',
      size: '12.1 GB',
      scenarios: '15 Threat Types',
      flowCount: '18,500,000 Flows',
      status: 'AVAILABLE ON GCS',
      features: ['Header Length', 'Flow IAT Max', 'Bwd Pkt Len', 'FIN Count', 'SYN Count'],
    },
  ];

  const activeData = datasets.find((d) => d.id === selectedDataset) || datasets[0];

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto pb-6">
      <PageHeader
        title="Dataset Explorer & Telemetry Ingestion"
        subtitle="Inspect, preprocess, and validate benchmark datasets used for training the latent temporal GNN world model."
        icon={Database}
        badge="DATA CORPUS"
        onExport={() => alert(`Exporting ${selectedDataset} Metadata...`)}
      />

      {/* Dataset Selection Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {datasets.map((d) => {
          const isSelected = selectedDataset === d.id;
          return (
            <div
              key={d.id}
              onClick={() => setSelectedDataset(d.id)}
              className="glass-panel p-5 rounded-lg cursor-pointer border transition-all hover:scale-[1.01]"
              style={{
                background: isSelected ? 'var(--color-slate-raised)' : 'var(--color-slate-surface)',
                borderColor: isSelected ? 'var(--color-now-accent)' : 'var(--color-slate-border)',
                boxShadow: isSelected ? '0 0 14px rgba(0, 242, 254, 0.2)' : 'none',
              }}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                  <Database size={18} className={isSelected ? 'text-cyan-400' : 'text-slate-400'} />
                  <h3 className="text-[15px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    {d.title}
                  </h3>
                </div>
                <span
                  className="text-[9px] font-mono font-bold px-2 py-0.5 rounded border uppercase"
                  style={{
                    background: 'rgba(16, 185, 129, 0.12)',
                    borderColor: 'rgba(16, 185, 129, 0.25)',
                    color: 'var(--color-emerald-accent)',
                  }}
                >
                  {d.status}
                </span>
              </div>

              <p className="text-[12px] leading-relaxed mb-4" style={{ color: 'var(--color-text-muted)' }}>
                {d.description}
              </p>

              <div className="grid grid-cols-3 gap-2 pt-3 border-t text-[11px] font-mono" style={{ borderColor: 'var(--color-slate-border)' }}>
                <div>
                  <span className="block text-[9.5px] uppercase" style={{ color: 'var(--color-text-muted)' }}>Size</span>
                  <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>{d.size}</span>
                </div>
                <div>
                  <span className="block text-[9.5px] uppercase" style={{ color: 'var(--color-text-muted)' }}>Scenarios</span>
                  <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>{d.scenarios}</span>
                </div>
                <div>
                  <span className="block text-[9.5px] uppercase" style={{ color: 'var(--color-text-muted)' }}>Flows</span>
                  <span className="font-bold text-cyan-400">{d.flowCount}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Dataset Details & Feature Breakdown */}
      <div
        className="glass-panel p-6 rounded-lg"
        style={{
          background: 'var(--color-slate-surface)',
          borderColor: 'var(--color-slate-border)',
        }}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-[16px] font-bold flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
              <FileSpreadsheet size={18} className="text-cyan-400" />
              {activeData.title} — Feature Schema & Micro-Batching
            </h2>
            <p className="text-[12px]" style={{ color: 'var(--color-text-muted)' }}>
              Standardized NetFlow feature vector schemas fed into graph neural network nodes.
            </p>
          </div>

          <button
            onClick={() => alert(`Downloading ${activeData.id} Schema...`)}
            className="p-2 px-3 rounded-md text-[11.5px] font-medium flex items-center gap-2 border hover:opacity-80 transition-all"
            style={{
              color: 'var(--color-text-primary)',
              background: 'var(--color-slate-raised)',
              borderColor: 'var(--color-slate-border)',
            }}
          >
            <Download size={14} />
            Download Preprocessed Parquet
          </button>
        </div>

        {/* Feature Tags List */}
        <div className="flex flex-wrap gap-2 mb-6">
          {activeData.features.map((feat) => (
            <span
              key={feat}
              className="text-[11px] font-mono px-2.5 py-1 rounded border font-semibold"
              style={{
                background: 'var(--color-slate-base)',
                borderColor: 'var(--color-slate-border)',
                color: 'var(--color-now-accent)',
              }}
            >
              {feat}
            </span>
          ))}
        </div>

        {/* Mock Dataset Sample Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-slate-border)' }}>
                <th className="pb-2.5 text-[11px] font-semibold uppercase text-muted">Flow ID</th>
                <th className="pb-2.5 text-[11px] font-semibold uppercase text-muted">Timestamp</th>
                <th className="pb-2.5 text-[11px] font-semibold uppercase text-muted">Source IP</th>
                <th className="pb-2.5 text-[11px] font-semibold uppercase text-muted">Destination IP</th>
                <th className="pb-2.5 text-[11px] font-semibold uppercase text-muted">Protocol</th>
                <th className="pb-2.5 text-[11px] font-semibold uppercase text-muted">Bytes</th>
                <th className="pb-2.5 text-[11px] font-semibold uppercase text-muted">Label</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-slate-border)] text-[12px] font-mono">
              <tr>
                <td className="py-2.5 text-cyan-400">FL-90812</td>
                <td className="py-2.5 text-slate-400">10:42:15.021</td>
                <td className="py-2.5 text-slate-200">192.168.1.105</td>
                <td className="py-2.5 text-slate-200">192.168.1.1</td>
                <td className="py-2.5 text-slate-300">TCP (445)</td>
                <td className="py-2.5 text-slate-300">14,250 B</td>
                <td className="py-2.5"><span className="text-rose-400 font-bold">Botnet SMB</span></td>
              </tr>
              <tr>
                <td className="py-2.5 text-cyan-400">FL-90813</td>
                <td className="py-2.5 text-slate-400">10:42:16.110</td>
                <td className="py-2.5 text-slate-200">192.168.1.108</td>
                <td className="py-2.5 text-slate-200">10.0.0.5</td>
                <td className="py-2.5 text-slate-300">HTTPS (443)</td>
                <td className="py-2.5 text-slate-300">1,420 B</td>
                <td className="py-2.5"><span className="text-emerald-400 font-bold">Normal</span></td>
              </tr>
              <tr>
                <td className="py-2.5 text-cyan-400">FL-90814</td>
                <td className="py-2.5 text-slate-400">10:42:17.842</td>
                <td className="py-2.5 text-slate-200">192.168.1.105</td>
                <td className="py-2.5 text-slate-200">192.168.1.200</td>
                <td className="py-2.5 text-slate-300">RDP (3389)</td>
                <td className="py-2.5 text-slate-300">88,100 B</td>
                <td className="py-2.5"><span className="text-amber-400 font-bold">Lateral Scan</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
