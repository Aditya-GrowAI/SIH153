/**
 * API service layer — centralized backend communication.
 * Phase 1: returns mock data. Production: calls FastAPI backend.
 */

import type {
  ForecastState,
  NetworkState,
  TrafficDataPoint,
  EvidenceItem,
  Alert,
  ModelMetrics,
  DatasetSummary,
  SystemService,
} from '../types';
import {
  mockForecast,
  mockNetwork,
  mockTraffic,
  mockEvidence,
  mockAlerts,
} from '../mock-data/overview';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const IS_DEMO = import.meta.env.VITE_APP_MODE === 'demo';

async function fetchApi<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`);
  return res.json();
}

export const api = {
  isDemo: () => IS_DEMO,
  apiUrl: () => API_URL,

  async getForecast(): Promise<ForecastState> {
    if (IS_DEMO) return mockForecast;
    return fetchApi<ForecastState>('/api/v1/forecast/window');
  },

  async getNetworkState(): Promise<NetworkState> {
    if (IS_DEMO) return mockNetwork;
    return fetchApi<NetworkState>('/api/v1/network/state');
  },

  async getTraffic(): Promise<TrafficDataPoint[]> {
    if (IS_DEMO) return mockTraffic;
    return fetchApi<TrafficDataPoint[]>('/api/v1/network/traffic');
  },

  async getEvidence(): Promise<EvidenceItem[]> {
    if (IS_DEMO) return mockEvidence;
    return fetchApi<EvidenceItem[]>('/api/v1/forecast/evidence');
  },

  async getAlerts(): Promise<Alert[]> {
    if (IS_DEMO) return mockAlerts;
    return fetchApi<Alert[]>('/api/v1/alerts');
  },

  async getModelMetrics(): Promise<ModelMetrics[]> {
    if (IS_DEMO) return [];
    return fetchApi<ModelMetrics[]>('/api/v1/models/metrics');
  },

  async getDatasets(): Promise<DatasetSummary[]> {
    if (IS_DEMO) return [];
    return fetchApi<DatasetSummary[]>('/api/v1/datasets');
  },

  async getSystemHealth(): Promise<SystemService[]> {
    if (IS_DEMO) {
      return [
        { name: 'Frontend', status: 'online' },
        { name: 'Backend API', status: 'offline' },
        { name: 'Model service', status: 'offline' },
        { name: 'Database', status: 'offline' },
      ];
    }
    return fetchApi<SystemService[]>('/api/v1/system/health');
  },

  async checkHealth(): Promise<boolean> {
    try {
      await fetchApi('/health');
      return true;
    } catch {
      return false;
    }
  },
};
