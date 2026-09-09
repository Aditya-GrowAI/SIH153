export const mockFeatureImportance = [
  { feature: 'Dest Port 445 (SMB) Volume', importance: 0.85 },
  { feature: 'New Source-Dest Pairs (5m)', importance: 0.72 },
  { feature: 'Avg Bytes/Packet', importance: 0.61 },
  { feature: 'Internal Subnet Comm %', importance: 0.54 },
  { feature: 'Connection Duration (std dev)', importance: 0.43 },
  { feature: 'Failed Connections Count', importance: 0.38 },
  { feature: 'Dest Port 3389 (RDP) Volume', importance: 0.29 },
  { feature: 'TCP Flags (SYN/ACK ratio)', importance: 0.21 },
];

export const mockTemporalContribution = [
  { time: 'T-5', contribution: 0.05 },
  { time: 'T-4', contribution: 0.08 },
  { time: 'T-3', contribution: 0.12 },
  { time: 'T-2', contribution: 0.25 },
  { time: 'T-1', contribution: 0.65 },
  { time: 'NOW', contribution: 1.0 },
];

export const mockCounterfactuals = [
  {
    condition: 'If Dest Port 445 volume was < 100/sec',
    currentProb: 0.82,
    newProb: 0.31,
    newStage: 'Discovery',
  },
  {
    condition: 'If Internal Subnet Comm % was < 20%',
    currentProb: 0.82,
    newProb: 0.45,
    newStage: 'Command & Control',
  },
  {
    condition: 'If New Source-Dest Pairs (5m) was 0',
    currentProb: 0.82,
    newProb: 0.15,
    newStage: 'Normal',
  },
];
