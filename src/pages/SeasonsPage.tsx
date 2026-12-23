import { useState, lazy, Suspense } from 'react';
import { BookOpen, Globe2, SlidersHorizontal, Sun } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { SeasonsHUD } from '@/features/seasons/components/SeasonsHUD';
import { ControlPanel } from '@/features/seasons/components/ControlPanel';
import { HemisphereComparison } from '@/features/seasons/components/HemisphereComparison';
import { DayNightPanel } from '@/features/seasons/components/DayNightPanel';
import { ExplanationPanel } from '@/features/seasons/components/ExplanationPanel';
import { GuidedTourOverlay } from '@/features/seasons/components/GuidedTourOverlay';
import { ExperienceOverlay } from '@/features/experiences/components/ExperienceOverlay';
import { EarthSelectionInspector } from '@/features/seasons/components/EarthSelectionInspector';
import { MobileBottomSheet } from '@/features/seasons/components/MobileBottomSheet';
import { useSeasonsStore } from '@/features/seasons/store/useSeasonsStore';
import { cn } from '@/lib/utils';

const SeasonsCanvas = lazy(() =>
  import('@/features/seasons/simulation/SeasonsCanvas').then((m) => ({
    default: m.SeasonsCanvas,
  }))
);

type PanelTabId = 'controls' | 'hemispheres' | 'daynight' | 'explain';

export function SeasonsPage() {
  const [activeTab, setActiveTab] = useState<PanelTabId>('controls');
  const isExperienceActive = useSeasonsStore((s) => s.isExperienceActive);

  const tabs: Array<{
    id: PanelTabId;
    label: string;
    shortLabel: string;
    icon: typeof SlidersHorizontal;
    render: () => React.ReactNode;
  }> = [
    {
      id: 'controls',
      label: 'Controls',
      shortLabel: 'Controls',
      icon: SlidersHorizontal,
      render: () => <ControlPanel />,
    },
    {
      id: 'hemispheres',
      label: 'Hemispheres',
      shortLabel: 'Compare',
      icon: Globe2,
      render: () => <HemisphereComparison />,
    },
    {
      id: 'daynight',
      label: 'Day & Night',
      shortLabel: 'Day/Night',
      icon: Sun,
      render: () => <DayNightPanel />,
    },
    {
      id: 'explain',
      label: 'Why It Works',
      shortLabel: 'Explain',
      icon: BookOpen,
      render: () => <ExplanationPanel />,
    },
  ];

  const currentTab = tabs.find((t) => t.id === activeTab) ?? tabs[0];

  return (
    <AppShell hideFooter>
      <div className="flex-1 flex flex-col lg:flex-row h-[calc(100svh-3.5rem)] overflow-hidden bg-[#050914]">
        {/* Primary 3D Viewport */}
        <section
          aria-label="3D Seasons Simulation Viewport"
          className="relative flex-1 min-h-[380px] h-[calc(100svh-3.5rem-88px)] lg:h-[calc(100svh-3.5rem)] w-full overflow-hidden"
        >
          <Suspense
            fallback={
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#050914] text-[#A4B1C2]">
                <div className="w-8 h-8 rounded-full border-2 border-[#55B9F5]/30 border-t-[#55B9F5] animate-spin" />
                <span className="text-xs font-mono">Loading 3D Seasons Simulator…</span>
              </div>
            }
          >
            <SeasonsCanvas />
          </Suspense>

          <SeasonsHUD />
          <EarthSelectionInspector />
          <GuidedTourOverlay />
          <ExperienceOverlay />

          {/* Subtle keyboard/interaction hint on desktop (hidden during cinematic mode) */}
          {!isExperienceActive && (
            <div className="hidden lg:flex pointer-events-none absolute bottom-3 right-3 z-20 items-center gap-2 rounded-lg border border-[#A3D9FF]/12 bg-[#050914]/78 px-3 py-1.5 text-[10px] font-mono text-[#6F7F96]">
              <span>Educational Scale</span>
              <span>·</span>
              <span>Tilt 23.44° fixed in inertial space</span>
            </div>
          )}
        </section>

        {/* Desktop Side Control & Explanation Panel */}
        <aside
          aria-label="Simulation controls and scientific explanations"
          className="hidden lg:flex flex-col w-[380px] xl:w-[400px] shrink-0 border-l border-[#A3D9FF]/12 bg-[#070D1B] h-full overflow-hidden"
        >
          <div
            role="tablist"
            aria-label="Simulator panels"
            className="grid grid-cols-4 border-b border-[#A3D9FF]/12 bg-[#050914]"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1 py-3 px-1 text-[10px] font-medium border-b-2 transition-colors cursor-pointer',
                    isActive
                      ? 'border-[#55B9F5] text-[#A3D9FF] bg-[#0B1220]'
                      : 'border-transparent text-[#6F7F96] hover:text-[#F4F7FC]'
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="truncate">{tab.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto earthlab-scroll p-4">
            <h2 className="text-sm font-semibold text-[#F4F7FC] mb-3.5">{currentTab.label}</h2>
            {currentTab.render()}
          </div>
        </aside>

        {/* Mobile Bottom Sheet (hidden during cinematic Experience mode) */}
        {!isExperienceActive && (
          <MobileBottomSheet
            tabs={tabs.map((t) => ({
              id: t.id,
              label: t.shortLabel,
              icon: <t.icon className="w-4 h-4" />,
              content: t.render(),
            }))}
            activeTabId={activeTab}
            onTabChange={(id) => setActiveTab(id as PanelTabId)}
          />
        )}
      </div>
    </AppShell>
  );
}
