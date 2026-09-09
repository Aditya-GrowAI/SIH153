/**
 * Shared TypeScript types for AEGIS-FORECAST.
 * Mirrors backend Pydantic schemas where applicable.
 */

export type RiskLevel = 'normal' | 'low' | 'medium' | 'high' | 'critical';

export type AttackStage =
  | 'Normal'
  | 'Reconnaissance'
  | 'Initial Access'
  | 'Execution'
  | 'Discovery'
  | 'Lateral Movement'
  | 'Command & Control'
  | 'Collection'
  | 'Exfiltration';

export type PredictionStatus = 'observed' | 'predicted' | 'current';

export interface TrajectoryStep {
  step: number;
  stage: AttackStage;
  probability: number;
  confidence: number;
  status: PredictionStatus;
  mitreTactic?: string;
  mitreTechnique?: string;
  mitreTechniqueId?: string;
}

export interface ForecastState {
  currentStage: AttackStage;
  nextPredictedStage: AttackStage;
  probability: number;
  confidence: number;
  riskScore: number;
  riskLevel: RiskLevel;
  forecastHorizon: number; // windows
  leadTimeSeconds: number;
  trajectory: TrajectoryStep[];
  probabilities: Record<string, number>;
}

export interface NetworkNode {
  id: string;
  label: string;
  ip: string;
  type: 'host' | 'server' | 'database' | 'router' | 'firewall';
  riskLevel: RiskLevel;
  currentStage: AttackStage;
  predictedStage?: AttackStage;
  connections: number;
  newConnections: number;
}

export interface NetworkEdge {
  id: string;
  source: string;
  target: string;
  traffic: number;
  suspicious: boolean;
}

export interface NetworkState {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  totalTraffic: number;
  suspiciousFlows: number;
  uniqueDestinations: number;
}

export interface EvidenceItem {
  id: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  impactScore: number; // 0-100 for bar width
  signalType: 'traffic' | 'connection' | 'port' | 'relationship' | 'frequency' | 'anomaly';
}

export interface Alert {
  id: string;
  type: 'forecast' | 'observed' | 'system' | 'model';
  severity: RiskLevel;
  timestamp: string;
  host?: string;
  message: string;
  stage?: AttackStage;
  status: PredictionStatus | 'active' | 'resolved';
  probability?: number;
}

export interface TrafficDataPoint {
  time: string;
  timestamp: number;
  volume: number;
  connections: number;
  uniqueDestinations: number;
  suspicious: number;
}

export interface ModelMetrics {
  name: string;
  macroF1: number | null;
  nextStateAccuracy: number | null;
  threeStepAccuracy: number | null;
  prAuc: number | null;
  meanLeadTime: number | null;
  inferenceTime: number | null;
}

export interface DatasetSummary {
  name: string;
  scenarios: number;
  flowCount: number | null;
  attackCount: number | null;
  status: 'ready' | 'processing' | 'unavailable';
  timeRange?: string;
}

export interface MitreMapping {
  tactic: string;
  technique: string;
  techniqueId: string;
  confidence: number;
  evidence: string[];
}

export interface SystemService {
  name: string;
  status: 'online' | 'degraded' | 'offline';
  latency?: number;
}

export interface DemoStep {
  step: number;
  label: string;
  description: string;
  forecast: ForecastState;
  network: NetworkState;
  traffic: TrafficDataPoint[];
  evidence: EvidenceItem[];
  alerts: Alert[];
}
