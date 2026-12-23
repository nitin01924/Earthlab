import { useSeasonsStore } from '../store/useSeasonsStore';
import { SEASONAL_EVENTS } from '../data/seasonalEvents';
import { cn } from '@/lib/utils';

export function SeasonalEventsBar() {
  const dayOfYear = useSeasonsStore((s) => s.dayOfYear);
  const selectSeasonalEvent = useSeasonsStore((s) => s.selectSeasonalEvent);

  return (
    <div
      className="grid grid-cols-2 gap-1.5"
      role="group"
      aria-label="Seasonal event shortcuts"
    >
      {SEASONAL_EVENTS.map((ev) => {
        const dist = Math.min(Math.abs(dayOfYear - ev.dayOfYear), 365.2422 - Math.abs(dayOfYear - ev.dayOfYear));
        const isSelected = dist < 12;
        return (
          <button
            key={ev.id}
            type="button"
            onClick={() => selectSeasonalEvent(ev.id)}
            className={cn(
              'rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer',
              isSelected
                ? 'bg-[#F5B955]/14 border-[#F5B955]/55 text-[#FFD992]'
                : 'bg-[#0B1220] border-[#A3D9FF]/12 text-[#A4B1C2] hover:border-[#55B9F5]/40 hover:text-[#F4F7FC]'
            )}
          >
            <div className="text-[11px] font-semibold leading-tight">{ev.name}</div>
            <div className="text-[10px] font-mono opacity-80 mt-0.5">{ev.approxDate}</div>
          </button>
        );
      })}
    </div>
  );
}
