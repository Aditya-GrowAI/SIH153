import { useState } from 'react';
import { Sliders, Shield, Bell, Moon, Sun, Save } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { useTheme } from '../context/ThemeContext';
import { useDemo } from '../context/DemoContext';

export function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { isPlaying, togglePlay } = useDemo();
  const [riskThreshold, setRiskThreshold] = useState(75);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div className="space-y-4 max-w-[1200px] mx-auto pb-6">
      <PageHeader
        title="Application Settings & Configuration"
        subtitle="Manage AI alert thresholds, theme preferences, live telemetry endpoints, and demo state."
        icon={Sliders}
        badge="CONFIG"
      />

      <div className="space-y-4">
        {/* Section 1: Appearance & Theme */}
        <div
          className="glass-panel p-5 rounded-lg border"
          style={{ background: 'var(--color-slate-surface)', borderColor: 'var(--color-slate-border)' }}
        >
          <h2 className="text-[15px] font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
            {theme === 'dark' ? <Moon size={16} className="text-amber-400" /> : <Sun size={16} className="text-blue-500" />}
            Theme & Interface Style
          </h2>
          <div className="flex items-center justify-between py-2 border-t" style={{ borderColor: 'var(--color-slate-border)' }}>
            <div>
              <span className="text-[13px] font-semibold block" style={{ color: 'var(--color-text-primary)' }}>
                Active Color Theme ({theme.toUpperCase()})
              </span>
              <span className="text-[11.5px]" style={{ color: 'var(--color-text-muted)' }}>
                Toggle between High-Contrast Cyber Dark Mode and Crisp Light Mode.
              </span>
            </div>

            <button
              onClick={toggleTheme}
              className="px-3 py-1.5 rounded-md text-[12px] font-medium border flex items-center gap-2 transition-all"
              style={{
                background: 'var(--color-slate-raised)',
                borderColor: 'var(--color-slate-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              {theme === 'dark' ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} className="text-blue-500" />}
              Switch Theme
            </button>
          </div>
        </div>

        {/* Section 2: AI Threat Score Thresholds */}
        <div
          className="glass-panel p-5 rounded-lg border"
          style={{ background: 'var(--color-slate-surface)', borderColor: 'var(--color-slate-border)' }}
        >
          <h2 className="text-[15px] font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
            <Shield size={16} className="text-cyan-400" />
            AI Predictive Alert Thresholds
          </h2>
          <div className="space-y-4 border-t pt-3" style={{ borderColor: 'var(--color-slate-border)' }}>
            <div>
              <div className="flex justify-between items-center mb-1 text-[13px]">
                <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                  Critical Risk Alert Cutoff ({riskThreshold} / 100)
                </span>
                <span className="font-mono text-cyan-400 font-bold">{riskThreshold} Score</span>
              </div>
              <input
                type="range"
                min="50"
                max="95"
                value={riskThreshold}
                onChange={(e) => setRiskThreshold(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
              <span className="text-[11px] block mt-1" style={{ color: 'var(--color-text-muted)' }}>
                Alerts triggering above this threat score will automatically dispatch SOC push notifications.
              </span>
            </div>
          </div>
        </div>

        {/* Section 3: Demo Mode Toggle */}
        <div
          className="glass-panel p-5 rounded-lg border"
          style={{ background: 'var(--color-slate-surface)', borderColor: 'var(--color-slate-border)' }}
        >
          <h2 className="text-[15px] font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
            <Bell size={16} className="text-amber-400" />
            Application Mode (Demo vs Live)
          </h2>
          <div className="flex items-center justify-between py-2 border-t" style={{ borderColor: 'var(--color-slate-border)' }}>
            <div>
              <span className="text-[13px] font-semibold block" style={{ color: 'var(--color-text-primary)' }}>
                Demo Scenario Playback ({isPlaying ? 'PLAYING' : 'PAUSED'})
              </span>
              <span className="text-[11.5px]" style={{ color: 'var(--color-text-muted)' }}>
                Inject synthetic attack progression scenarios for evaluation and demonstration.
              </span>
            </div>

            <button
              onClick={togglePlay}
              className="px-3 py-1.5 rounded-md text-[12px] font-medium border transition-all"
              style={{
                background: isPlaying ? 'rgba(0, 242, 254, 0.15)' : 'var(--color-slate-raised)',
                borderColor: isPlaying ? 'var(--color-now-accent)' : 'var(--color-slate-border)',
                color: isPlaying ? 'var(--color-now-accent)' : 'var(--color-text-secondary)',
              }}
            >
              {isPlaying ? 'Pause Scenario' : 'Play Scenario'}
            </button>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded-md text-[13px] font-bold flex items-center gap-2 transition-all text-black cursor-pointer"
            style={{
              background: 'var(--color-now-accent)',
              boxShadow: '0 0 12px rgba(0, 242, 254, 0.3)',
            }}
          >
            <Save size={15} />
            {saved ? 'Settings Saved!' : 'Save Preferences'}
          </button>
        </div>
      </div>
    </div>
  );
}
