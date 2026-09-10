import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { TopHeader } from '../components/layout/TopHeader';
import { Sidebar } from '../components/layout/Sidebar';
import { DemoBanner } from '../components/layout/DemoBanner';
import { AlertDrawer } from '../components/layout/AlertDrawer';
import { CommandPalette } from '../components/layout/CommandPalette';

const isDemo = import.meta.env.VITE_APP_MODE === 'demo';

export function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsCommandPaletteOpen((open) => !open);
      }
      if (e.key === 'b' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSidebarCollapsed((c) => !c);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden cyber-grid-bg transition-colors duration-200">
      <DemoBanner visible={isDemo} />
      <TopHeader
        isDemo={isDemo}
        onAlertsClick={() => setIsAlertsOpen(!isAlertsOpen)}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
      />
      <div className="flex flex-1 min-h-0">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((c) => !c)}
        />
        <main
          className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 transition-colors duration-200"
          style={{ background: 'var(--color-slate-base)' }}
        >
          <Outlet />
        </main>
      </div>
      <AlertDrawer isOpen={isAlertsOpen} onClose={() => setIsAlertsOpen(false)} />
      <CommandPalette isOpen={isCommandPaletteOpen} onClose={() => setIsCommandPaletteOpen(false)} />
    </div>
  );
}
