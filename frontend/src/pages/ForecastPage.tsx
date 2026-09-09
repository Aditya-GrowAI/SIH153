import { HeroRiskPanel } from '../components/overview/HeroRiskPanel';
import { NextAttackState } from '../components/overview/NextAttackState';
import { ProbabilityDistribution } from '../components/forecast/ProbabilityDistribution';
import { ForecastTable } from '../components/forecast/ForecastTable';
import { mockForecast } from '../mock-data/overview';

export function ForecastPage() {
  const f = mockForecast;

  return (
    <div className="p-4 space-y-3 max-w-[1400px]">
      <div className="mb-4">
        <h1 className="text-[18px] font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Attack Forecast
        </h1>
        <p className="text-[13px]" style={{ color: 'var(--color-text-muted)' }}>
          Predicting future network-state transitions from observed telemetry.
        </p>
      </div>

      {/* Row 1: Key forecast metrics */}
      <div className="grid gap-3" style={{ gridTemplateColumns: '1fr 320px' }}>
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
      </div>

      {/* Row 2: Distribution and Table */}
      <div className="grid gap-3" style={{ gridTemplateColumns: '320px 1fr' }}>
        <ProbabilityDistribution probabilities={f.probabilities} />
        <ForecastTable trajectory={f.trajectory} />
      </div>
    </div>
  );
}
