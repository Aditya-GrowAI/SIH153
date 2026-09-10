import { LayoutDashboard } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { HeroRiskPanel } from '../components/overview/HeroRiskPanel';
import { NextAttackState } from '../components/overview/NextAttackState';
import { AttackProgression } from '../components/overview/AttackProgression';
import { ForecastLeadTime } from '../components/overview/ForecastLeadTime';
import { WhyThisForecast } from '../components/overview/WhyThisForecast';
import { TrafficCharts } from '../components/overview/TrafficCharts';
import { NetworkMiniGraph } from '../components/overview/NetworkMiniGraph';
import { SuspiciousFlowsTable } from '../components/overview/SuspiciousFlowsTable';
import {
  mockForecast,
  mockNetwork,
  mockTraffic,
  mockEvidence,
} from '../mock-data/overview';

export function OverviewPage() {
  const f = mockForecast;

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto pb-6">
      {/* Top Banner Header */}
      <PageHeader
        title="Security Overview"
        subtitle="Real-time SOC Threat Intelligence, Multi-Step Lookahead & Predictive Cyber Telemetry."
        icon={LayoutDashboard}
        badge="SOC COMMAND"
        onExport={() => alert('Exporting SOC Report...')}
      />

      {/* Row 1: Hero risk panel + next attack state + lead time */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        <div className="lg:col-span-6 xl:col-span-7">
          <HeroRiskPanel
            riskScore={f.riskScore}
            riskLevel={f.riskLevel}
            confidence={f.confidence}
            forecastHorizon={f.forecastHorizon}
            leadTimeSeconds={f.leadTimeSeconds}
          />
        </div>
        <div className="lg:col-span-3 xl:col-span-3">
          <NextAttackState
            currentStage={f.currentStage}
            nextStage={f.nextPredictedStage}
            probability={f.probability}
            confidence={f.confidence}
            forecastHorizon={f.forecastHorizon}
          />
        </div>
        <div className="lg:col-span-3 xl:col-span-2">
          <ForecastLeadTime
            currentSeconds={f.leadTimeSeconds}
            historicalAvg={420}
            best={192}
            median={360}
          />
        </div>
      </div>

      {/* Row 2: Kill-chain attack progression timeline */}
      <AttackProgression trajectory={f.trajectory} />

      {/* Row 3: Why this forecast + Network activity + Topology */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* Left 8 cols: Signals & Traffic Telemetry */}
        <div className="lg:col-span-8 space-y-3.5">
          <WhyThisForecast evidence={mockEvidence} />
          <TrafficCharts data={mockTraffic} />
        </div>

        {/* Right 4 cols: Network mini graph topology */}
        <div className="lg:col-span-4">
          <NetworkMiniGraph network={mockNetwork} />
        </div>
      </div>

      {/* Row 4: Suspicious flows table */}
      <SuspiciousFlowsTable />
    </div>
  );
}
