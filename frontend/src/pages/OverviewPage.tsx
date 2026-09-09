import { HeroRiskPanel } from '../components/overview/HeroRiskPanel';
import { NextAttackState } from '../components/overview/NextAttackState';
import { AttackProgression } from '../components/overview/AttackProgression';
import { ForecastLeadTime } from '../components/overview/ForecastLeadTime';
import { WhyThisForecast } from '../components/overview/WhyThisForecast';
import { TrafficCharts } from '../components/overview/TrafficCharts';
import { NetworkMiniGraph } from '../components/overview/NetworkMiniGraph';
import {
  mockForecast,
  mockNetwork,
  mockTraffic,
  mockEvidence,
} from '../mock-data/overview';

export function OverviewPage() {
  const f = mockForecast;

  return (
    <div className="p-4 space-y-3 max-w-[1400px]">
      {/* Row 1: Hero risk panel + next attack state + lead time */}
      <div className="grid gap-3" style={{ gridTemplateColumns: '1fr 260px 240px' }}>
        <HeroRiskPanel
          riskScore={f.riskScore}
          riskLevel={f.riskLevel}
          confidence={f.confidence}
          forecastHorizon={f.forecastHorizon}
          leadTimeSeconds={f.leadTimeSeconds}
        />
        <NextAttackState
          currentStage={f.currentStage}
          nextStage={f.nextPredictedStage}
          probability={f.probability}
          confidence={f.confidence}
          forecastHorizon={f.forecastHorizon}
        />
        <ForecastLeadTime
          currentSeconds={f.leadTimeSeconds}
          historicalAvg={420}
          best={192}
          median={360}
        />
      </div>

      {/* Row 2: Attack progression timeline — THE loudest element */}
      <AttackProgression trajectory={f.trajectory} />

      {/* Row 3: Why this forecast + network context + traffic */}
      <div className="grid gap-3" style={{ gridTemplateColumns: '1fr 280px' }}>
        {/* Left column: evidence + traffic stacked */}
        <div className="space-y-3">
          <WhyThisForecast evidence={mockEvidence} />
          <TrafficCharts data={mockTraffic} />
        </div>

        {/* Right column: network mini graph */}
        <div>
          <NetworkMiniGraph network={mockNetwork} />
        </div>
      </div>
    </div>
  );
}
