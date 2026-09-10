import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';
import { Activity, Server, Cpu, Database, CheckCircle2, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { chartDefaults } from '../styles/tokens';

const mockSystemData = [
  { time: '10:00', cpu: 12, mem: 45, latency: 42, qps: 1200 },
  { time: '10:05', cpu: 15, mem: 45, latency: 48, qps: 1250 },
  { time: '10:10', cpu: 28, mem: 46, latency: 85, qps: 1800 },
  { time: '10:15', cpu: 18, mem: 46, latency: 51, qps: 1300 },
  { time: '10:20', cpu: 14, mem: 46, latency: 44, qps: 1240 },
  { time: '10:25', cpu: 16, mem: 46, latency: 46, qps: 1248 },
];

export function SystemHealthPage() {
  return (
    <div className="space-y-4 max-w-[1600px] mx-auto pb-6">
      <PageHeader
        title="System Health & Infrastructure Telemetry"
        subtitle="Backend service uptime, model inference performance, database queues, and streaming pipelines."
        icon={Activity}
        badge="SOC HEALTH"
      />

      {/* Metric Cards Top Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
        <MetricCard
          title="API Latency (p99)"
          value="46 ms"
          subtext="Normal latency threshold (< 100ms)"
          icon={Activity}
        />
        <MetricCard
          title="Model Inference Time"
          value="12 ms"
          subtext="GPU PyTorch TensorRT acceleration"
          icon={Cpu}
        />
        <MetricCard
          title="Active Telemetry Streams"
          value="1,248 / sec"
          subtext="NetFlow Kafka ingress topic"
          icon={Server}
        />
        <MetricCard
          title="Database Queue Depth"
          value="0 Pending"
          subtext="PostgreSQL & Redis cache synced"
          icon={Database}
        />
      </div>

      {/* Main Charts & Service Status Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* Left 7 cols: Resource Utilization Line Chart */}
        <div
          className="lg:col-span-7 glass-panel p-5 rounded-lg flex flex-col justify-between"
          style={{ background: 'var(--color-slate-surface)', borderColor: 'var(--color-slate-border)' }}
        >
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-[15px] font-bold" style={{ color: 'var(--color-text-primary)' }}>
                Infrastructure Resource Utilization
              </h2>
              <p className="text-[12px]" style={{ color: 'var(--color-text-muted)' }}>
                CPU %, Memory % and Inference Latency over time.
              </p>
            </div>
            <span
              className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border text-emerald-400"
              style={{ background: 'rgba(16, 185, 129, 0.12)', borderColor: 'rgba(16, 185, 129, 0.25)' }}
            >
              HEALTHY
            </span>
          </div>

          <div style={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockSystemData} margin={{ top: 10, right: 20, bottom: 0, left: -20 }}>
                <CartesianGrid stroke={chartDefaults.gridStroke} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                <RechartsTooltip
                  contentStyle={{
                    background: chartDefaults.tooltipBg,
                    border: `1px solid ${chartDefaults.tooltipBorder}`,
                    borderRadius: 6,
                    fontSize: 12,
                    color: chartDefaults.tooltipText,
                  }}
                />
                <Line type="monotone" dataKey="cpu" name="CPU %" stroke="var(--color-now-accent)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="mem" name="Memory %" stroke="var(--color-risk-medium)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="latency" name="Latency (ms)" stroke="var(--color-risk-high)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 5 cols: Microservices Status List */}
        <div
          className="lg:col-span-5 glass-panel p-5 rounded-lg flex flex-col justify-between"
          style={{ background: 'var(--color-slate-surface)', borderColor: 'var(--color-slate-border)' }}
        >
          <div>
            <h2 className="text-[15px] font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
              <ShieldCheck size={18} className="text-emerald-400" /> Microservice Operational Status
            </h2>

            <div className="space-y-3">
              <ServiceRow name="NetFlow Ingestion Worker" uptime="99.98%" latency="4ms" status="HEALTHY" />
              <ServiceRow name="Temporal GNN World Model" uptime="99.95%" latency="12ms" status="HEALTHY" />
              <ServiceRow name="SHAP Explainability Worker" uptime="99.90%" latency="35ms" status="HEALTHY" />
              <ServiceRow name="MITRE Mapping Engine" uptime="100.0%" latency="2ms" status="HEALTHY" />
              <ServiceRow name="Alert Notification Dispatcher" uptime="99.99%" latency="8ms" status="HEALTHY" />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t flex justify-between text-[11.5px]" style={{ borderColor: 'var(--color-slate-border)' }}>
            <span style={{ color: 'var(--color-text-muted)' }}>Cluster Node: worker-node-01</span>
            <span className="font-mono text-cyan-400">Kubernetes v1.30.2</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  title,
  value,
  subtext,
  icon: Icon,
}: {
  title: string;
  value: string;
  subtext: string;
  icon: React.ElementType;
}) {
  return (
    <div
      className="glass-panel p-4 rounded-lg flex flex-col justify-between border"
      style={{ background: 'var(--color-slate-surface)', borderColor: 'var(--color-slate-border)' }}
    >
      <div className="flex justify-between items-start mb-2">
        <span className="text-[11.5px] font-medium" style={{ color: 'var(--color-text-muted)' }}>
          {title}
        </span>
        <Icon size={16} className="text-cyan-400" />
      </div>

      <div>
        <span className="text-[22px] font-mono font-bold" style={{ color: 'var(--color-text-primary)' }}>
          {value}
        </span>
        <span className="text-[10.5px] block mt-1" style={{ color: 'var(--color-text-muted)' }}>
          {subtext}
        </span>
      </div>
    </div>
  );
}

function ServiceRow({ name, uptime, latency, status }: { name: string; uptime: string; latency: string; status: string }) {
  return (
    <div
      className="p-3 rounded-lg border flex items-center justify-between"
      style={{ background: 'var(--color-slate-base)', borderColor: 'var(--color-slate-border)' }}
    >
      <div className="flex items-center gap-2.5">
        <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
        <div>
          <span className="text-[12.5px] font-bold block" style={{ color: 'var(--color-text-primary)' }}>
            {name}
          </span>
          <span className="text-[10.5px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
            Uptime {uptime} • Latency {latency}
          </span>
        </div>
      </div>

      <span
        className="text-[9px] font-mono font-bold px-2 py-0.5 rounded border text-emerald-400"
        style={{ background: 'rgba(16, 185, 129, 0.12)', borderColor: 'rgba(16, 185, 129, 0.25)' }}
      >
        {status}
      </span>
    </div>
  );
}
