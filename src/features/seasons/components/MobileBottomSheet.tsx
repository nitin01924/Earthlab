import { useState, type ReactNode } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface MobileTab {
  id: string;
  label: string;
  icon: ReactNode;
  content: ReactNode;
}

export interface MobileBottomSheetProps {
  tabs: MobileTab[];
  activeTabId: string;
  onTabChange: (id: string) => void;
}

/**
 * Intentional mobile bottom-sheet interface for touch-first controls.
 * Expands/collapses cleanly without obscuring the 3D scene by default.
 */
export function MobileBottomSheet({
  tabs,
  activeTabId,
  onTabChange,
}: MobileBottomSheetProps) {
  const [expanded, setExpanded] = useState(false);
  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];

  return (
    <div
      className={cn(
        'lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#A3D9FF]/20 bg-[#050914]/96 backdrop-blur-lg transition-[height] duration-250 flex flex-col shadow-2xl',
        expanded ? 'h-[62svh]' : 'h-auto'
      )}
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {/* Grab handle / collapse bar */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        aria-label={expanded ? 'Collapse simulator controls' : 'Expand simulator controls'}
        className="w-full flex items-center justify-between px-4 py-2 border-b border-[#A3D9FF]/10 cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <span className="h-1 w-8 rounded-full bg-[#A3D9FF]/30" aria-hidden="true" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A3D9FF]">
            {activeTab.label}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] text-[#A4B1C2]">
          {expanded ? (
            <>
              Hide <ChevronDown className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              Open <ChevronUp className="w-3.5 h-3.5" />
            </>
          )}
        </span>
      </button>

      {/* Scrollable active tab body when expanded */}
      {expanded && (
        <div className="flex-1 overflow-y-auto earthlab-scroll px-4 py-3.5">
          {activeTab.content}
        </div>
      )}

      {/* Large touch-target tab bar */}
      <div
        role="tablist"
        aria-label="Simulator panel sections"
        className="grid grid-cols-4 border-t border-[#A3D9FF]/10"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                onTabChange(tab.id);
                setExpanded(true);
              }}
              className={cn(
                'flex flex-col items-center justify-center gap-1 py-2.5 min-h-[54px] text-[10px] font-medium transition-colors cursor-pointer',
                isActive ? 'text-[#A3D9FF] bg-[#111C2D]/70' : 'text-[#6F7F96]'
              )}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
