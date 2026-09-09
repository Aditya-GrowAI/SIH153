/**
 * Mock data for the Overview page.
 * Clearly labeled as mock — not backend output.
 * Values are plausible but synthetic.
 */

import type {
  ForecastState,
  NetworkState,
  TrafficDataPoint,
  EvidenceItem,
  Alert,
} from '../types';

export const mockForecast: ForecastState = {
  currentStage: 'Discovery',
  nextPredictedStage: 'Lateral Movement',
  probability: 0.82,
  confidence: 0.91,
  riskScore: 82,
  riskLevel: 'high',
  forecastHorizon: 3,
  leadTimeSeconds: 384, // 6m 24s
  trajectory: [
    { step: -3, stage: 'Normal', probability: 1.0, confidence: 1.0, status: 'observed' },
    { step: -2, stage: 'Reconnaissance', probability: 1.0, confidence: 1.0, status: 'observed', mitreTactic: 'Reconnaissance', mitreTechnique: 'Active Scanning', mitreTechniqueId: 'T1595' },
    { step: -1, stage: 'Discovery', probability: 1.0, confidence: 1.0, status: 'observed', mitreTactic: 'Discovery', mitreTechnique: 'Network Service Discovery', mitreTechniqueId: 'T1046' },
    { step: 0, stage: 'Discovery', probability: 1.0, confidence: 1.0, status: 'current', mitreTactic: 'Discovery', mitreTechnique: 'System Information Discovery', mitreTechniqueId: 'T1082' },
    { step: 1, stage: 'Lateral Movement', probability: 0.82, confidence: 0.91, status: 'predicted', mitreTactic: 'Lateral Movement', mitreTechnique: 'Remote Services', mitreTechniqueId: 'T1021' },
    { step: 2, stage: 'Command & Control', probability: 0.61, confidence: 0.78, status: 'predicted', mitreTactic: 'Command and Control', mitreTechnique: 'Application Layer Protocol', mitreTechniqueId: 'T1071' },
    { step: 3, stage: 'Collection', probability: 0.43, confidence: 0.65, status: 'predicted', mitreTactic: 'Collection', mitreTechnique: 'Data from Local System', mitreTechniqueId: 'T1005' },
  ],
  probabilities: {
    'Lateral Movement': 0.82,
    'Command & Control': 0.51,
    'Discovery': 0.34,
    'Collection': 0.09,
    'Normal': 0.05,
  },
};

export const mockNetwork: NetworkState = {
  nodes: [
    { id: 'host-01', label: 'Host-01', ip: '192.168.1.10', type: 'host', riskLevel: 'medium', currentStage: 'Reconnaissance', connections: 18, newConnections: 3 },
    { id: 'host-02', label: 'Host-02', ip: '192.168.1.15', type: 'host', riskLevel: 'low', currentStage: 'Normal', connections: 8, newConnections: 0 },
    { id: 'host-23', label: 'Host-23', ip: '192.168.1.42', type: 'host', riskLevel: 'high', currentStage: 'Discovery', predictedStage: 'Lateral Movement', connections: 42, newConnections: 7 },
    { id: 'server-01', label: 'Server-01', ip: '10.0.0.5', type: 'server', riskLevel: 'medium', currentStage: 'Normal', connections: 64, newConnections: 4 },
    { id: 'server-02', label: 'Server-02', ip: '10.0.0.10', type: 'server', riskLevel: 'low', currentStage: 'Normal', connections: 31, newConnections: 1 },
    { id: 'db-01', label: 'DB-01', ip: '10.0.1.20', type: 'database', riskLevel: 'medium', currentStage: 'Normal', connections: 22, newConnections: 2 },
    { id: 'fw-01', label: 'FW-01', ip: '10.0.0.1', type: 'firewall', riskLevel: 'normal', currentStage: 'Normal', connections: 128, newConnections: 0 },
  ],
  edges: [
    { id: 'e1', source: 'host-23', target: 'server-01', traffic: 2400, suspicious: true },
    { id: 'e2', source: 'host-01', target: 'server-01', traffic: 800, suspicious: false },
    { id: 'e3', source: 'host-02', target: 'server-02', traffic: 350, suspicious: false },
    { id: 'e4', source: 'server-01', target: 'db-01', traffic: 1200, suspicious: true },
    { id: 'e5', source: 'host-23', target: 'server-02', traffic: 600, suspicious: true },
    { id: 'e6', source: 'host-01', target: 'fw-01', traffic: 200, suspicious: false },
    { id: 'e7', source: 'host-23', target: 'host-01', traffic: 180, suspicious: true },
  ],
  totalTraffic: 5730,
  suspiciousFlows: 47,
  uniqueDestinations: 12,
};

function generateTraffic(minutes: number): TrafficDataPoint[] {
  const now = Date.now();
  const points: TrafficDataPoint[] = [];
  for (let i = minutes; i >= 0; i--) {
    const t = now - i * 60_000;
    const d = new Date(t);
    const base = 120 + Math.sin(i / 5) * 30;
    const spike = i < 8 ? (8 - i) * 15 : 0;
    points.push({
      time: `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`,
      timestamp: t,
      volume: Math.round(base + spike + Math.random() * 20),
      connections: Math.round(40 + spike * 0.5 + Math.random() * 10),
      uniqueDestinations: Math.round(8 + (spike > 0 ? 4 : 0) + Math.random() * 3),
      suspicious: Math.round(spike > 0 ? spike * 0.3 + Math.random() * 5 : Math.random() * 2),
    });
  }
  return points;
}

export const mockTraffic = generateTraffic(30);

export const mockEvidence: EvidenceItem[] = [
  { id: 'ev-1', description: 'Internal host-to-host communication increasing', impact: 'high', impactScore: 92, signalType: 'traffic' },
  { id: 'ev-2', description: 'New source-destination relationship detected', impact: 'high', impactScore: 85, signalType: 'relationship' },
  { id: 'ev-3', description: 'Unusual destination port activity on Host-23', impact: 'medium', impactScore: 68, signalType: 'port' },
  { id: 'ev-4', description: 'Connection frequency rising across subnet', impact: 'medium', impactScore: 61, signalType: 'frequency' },
  { id: 'ev-5', description: 'Anomalous packet size distribution', impact: 'low', impactScore: 34, signalType: 'anomaly' },
];

export const mockAlerts: Alert[] = [
  {
    id: 'alert-001',
    type: 'forecast',
    severity: 'high',
    timestamp: new Date(Date.now() - 120_000).toISOString(),
    host: 'Host-23',
    message: 'Likely transition to Lateral Movement within 2 forecast windows',
    stage: 'Lateral Movement',
    status: 'predicted',
    probability: 0.82,
  },
  {
    id: 'alert-002',
    type: 'observed',
    severity: 'medium',
    timestamp: new Date(Date.now() - 300_000).toISOString(),
    host: 'Host-23',
    message: 'Discovery activity detected — network service scanning observed',
    stage: 'Discovery',
    status: 'observed',
  },
  {
    id: 'alert-003',
    type: 'observed',
    severity: 'low',
    timestamp: new Date(Date.now() - 600_000).toISOString(),
    host: 'Host-01',
    message: 'Reconnaissance activity — active scanning from internal host',
    stage: 'Reconnaissance',
    status: 'observed',
  },
];
