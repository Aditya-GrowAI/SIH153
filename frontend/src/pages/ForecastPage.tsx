import { TrendingUp } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { HeroRiskPanel } from '../components/overview/HeroRiskPanel';
import { NextAttackState } from '../components/overview/NextAttackState';
import { ProbabilityDistribution } from '../components/forecast/ProbabilityDistribution';
import { ForecastTable } from '../components/forecast/ForecastTable';
import { mockForecast } from '../mock-data/overview';

export function ForecastPage() {
  const f = mockForecast;

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto pb-6">
      <PageHeader
        title="Attack Progression Forecast"
        subtitle="Generative latent world model predicting high-confidence future cyber attack trajectories."
        icon={TrendingUp}
        badge="TEMPORAL GNN"
        onExport={() => alert('Exporting Forecast Trajectory...')}
      />

      {/* Row 1: Key forecast metrics */}
      <div className="grid gap-3.5 grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <HeroRiskPanel
            riskScore={f.riskScore}
            riskLevel={f.riskLevel}
            confidence={f.confidence}
            forecastHorizon={f.forecastHorizon}
            leadTimeSeconds={f.leadTimeSeconds}
          />
        </div>
        <div className="lg:col-span-4">
          <NextAttackState
            currentStage={f.currentStage}
            nextStage={f.nextPredictedStage}
            probability={f.probability}
            confidence={f.confidence}
            forecastHorizon={f.forecastHorizon}
          />
        </div>
      </div>

      {/* Row 2: Distribution and Table */}
      <div className="grid gap-3.5 grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <ProbabilityDistribution probabilities={f.probabilities} />
        </div>
        <div className="lg:col-span-8">
          <ForecastTable trajectory={f.trajectory} />
        </div>
      </div>
    </div>
  );
}
