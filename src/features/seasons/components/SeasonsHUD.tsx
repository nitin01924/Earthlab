import { useMemo } from 'react';
import { BookOpen, Compass, Film, GraduationCap, RotateCw } from 'lucide-react';
import { useSeasonsStore } from '../store/useSeasonsStore';
import { computeOrbitalState } from '../utils/astronomy';
import { SEASONAL_EVENT_MAP } from '../data/seasonalEvents';
import { formatDayOfYearToDate, formatDegrees } from '@/lib/utils';
import { cn } from '@/lib/utils';

export function SeasonsHUD() {
  const dayOfYear = useSeasonsStore((s) => s.dayOfYear);
  const learningMode = useSeasonsStore((s) => s.learningMode);
  const setLearningMode = useSeasonsStore((s) => s.setLearningMode);
  const isTourActive = useSeasonsStore((s) => s.isTourActive);
  const startTour = useSeasonsStore((s) => s.startTour);
  const isExperienceActive = useSeasonsStore((s) => s.isExperienceActive);
  const startExperience = useSeasonsStore((s) => s.startExperience);
  const isEarthSelected = useSeasonsStore((s) => s.isEarthSelected);
  const toggleEarthSelected = useSeasonsStore((s) => s.toggleEarthSelected);

  const orbital = useMemo(() => computeOrbitalState(dayOfYear), [dayOfYear]);
  const event = SEASONAL_EVENT_MAP[orbital.nearestEventId];

  if (isExperienceActive) return null;

  return (
    <div className="pointer-events-none absolute top-3 left-3 right-3 z-20 flex flex-wrap items-start justify-between gap-2">
      {/* Live astronomical readout chip */}
      <div className="pointer-events-auto rounded-xl border border-[#A3D9FF]/16 bg-[#050914]/86 backdrop-blur-md px-3.5 py-2.5 shadow-lg">
        <div className="flex items-center gap-3 flex-wrap">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#6F7F96]">
              Simulated Date
            </div>
            <div className="font-mono text-sm sm:text-base font-semibold text-[#F4F7FC] tabular-nums">
              {formatDayOfYearToDate(dayOfYear)}
            </div>
          </div>

          <div className="h-7 w-px bg-[#A3D9FF]/15 hidden sm:block" />

          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#6F7F96]">
              Nearest Event
            </div>
            <div className="text-xs sm:text-sm font-medium text-[#FFD992]">{event.name}</div>
          </div>

          <div className="h-7 w-px bg-[#A3D9FF]/15 hidden md:block" />

          <div className="hidden md:block">
            <div className="text-[10px] uppercase tracking-wider text-[#6F7F96]">
              Solar Declination
            </div>
            <div className="font-mono text-xs font-semibold text-[#A3D9FF] tabular-nums">
              {orbital.solarDeclinationDeg >= 0 ? '+' : ''}
              {formatDegrees(orbital.solarDeclinationDeg, 1)}
            </div>
          </div>

          {learningMode === 'deep' && (
            <>
              <div className="h-7 w-px bg-[#A3D9FF]/15 hidden lg:block" />
              <div className="hidden lg:block">
                <div className="text-[10px] uppercase tracking-wider text-[#6F7F96]">
                  Heliocentric Dist.
                </div>
                <div className="font-mono text-xs font-semibold text-[#F4F7FC] tabular-nums">
                  {orbital.distanceMillionKm.toFixed(1)}M km ({orbital.distanceAU.toFixed(4)} AU)
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mode toggle + Guided Tour trigger */}
      <div className="pointer-events-auto flex items-center gap-2">
        <div
          role="group"
          aria-label="Learning explanation level"
          className="inline-flex rounded-lg border border-[#A3D9FF]/18 bg-[#050914]/86 backdrop-blur-md p-0.5"
        >
          <button
            type="button"
            onClick={() => setLearningMode('beginner')}
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer',
              learningMode === 'beginner'
                ? 'bg-[#55B9F5]/22 text-[#A3D9FF]'
                : 'text-[#A4B1C2] hover:text-[#F4F7FC]'
            )}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Beginner</span>
          </button>
          <button
            type="button"
            onClick={() => setLearningMode('deep')}
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer',
              learningMode === 'deep'
                ? 'bg-[#F5B955]/20 text-[#FFD992]'
                : 'text-[#A4B1C2] hover:text-[#F4F7FC]'
            )}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Deep</span>
          </button>
        </div>

        {!isTourActive && (
          <>
            <button
              type="button"
              onClick={toggleEarthSelected}
              aria-pressed={isEarthSelected}
              className={cn(
                'inline-flex items-center gap-1.5 h-8 px-2.5 sm:px-3 rounded-lg border text-xs font-semibold backdrop-blur-md transition-colors cursor-pointer',
                isEarthSelected
                  ? 'border-[#55B9F5]/80 bg-[#55B9F5] text-[#050914]'
                  : 'border-[#A3D9FF]/24 bg-[#050914]/86 text-[#F4F7FC] hover:border-[#55B9F5]/50 hover:text-[#A3D9FF]'
              )}
              title="Select Earth to adjust its axial spin speed"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isEarthSelected ? 'Earth Selected' : 'Select Earth'}</span>
            </button>
            <button
              type="button"
              onClick={startExperience}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#F5B955]/50 bg-[#F5B955]/16 hover:bg-[#F5B955]/26 text-xs font-semibold text-[#FFD992] backdrop-blur-md transition-colors cursor-pointer"
            >
              <Film className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Experience</span>
            </button>
            <button
              type="button"
              onClick={startTour}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#55B9F5]/45 bg-[#55B9F5]/16 hover:bg-[#55B9F5]/26 text-xs font-semibold text-[#A3D9FF] backdrop-blur-md transition-colors cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Tour</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
