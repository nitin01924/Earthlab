import { useMemo } from 'react';
import { MapPin, Moon, Sun, Sunrise, Sunset } from 'lucide-react';
import { useSeasonsStore } from '../store/useSeasonsStore';
import { STUDY_LOCATIONS, LOCATION_MAP } from '../data/locations';
import { THREE_MOTIONS } from '../data/explanations';
import { computeOrbitalState, evaluateLocationSolarStatus } from '../utils/astronomy';
import { formatDegrees, formatHoursToHM, cn } from '@/lib/utils';

export function DayNightPanel() {
  const dayOfYear = useSeasonsStore((s) => s.dayOfYear);
  const earthRotationY = useSeasonsStore((s) => s.earthRotationY);
  const selectedLocationId = useSeasonsStore((s) => s.selectedLocationId);
  const setSelectedLocation = useSeasonsStore((s) => s.setSelectedLocation);
  const learningMode = useSeasonsStore((s) => s.learningMode);

  const orbital = useMemo(() => computeOrbitalState(dayOfYear), [dayOfYear]);
  const location = LOCATION_MAP[selectedLocationId];
  const status = useMemo(
    () =>
      evaluateLocationSolarStatus(location.latDeg, location.lonDeg, earthRotationY, orbital),
    [location, earthRotationY, orbital]
  );

  const StatusIcon =
    status.localStatus === 'Day'
      ? Sun
      : status.localStatus === 'Dawn'
        ? Sunrise
        : status.localStatus === 'Dusk'
          ? Sunset
          : Moon;

  return (
    <div className="space-y-4">
      {/* Location Selector */}
      <div className="space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6F7F96]">
          Select Location on Globe
        </div>
        <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Study locations">
          {STUDY_LOCATIONS.map((loc) => {
            const active = loc.id === selectedLocationId;
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => setSelectedLocation(loc.id)}
                className={cn(
                  'flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'bg-[#111C2D] border-[#55B9F5]/55 text-[#F4F7FC]'
                    : 'bg-[#0B1220] border-[#A3D9FF]/12 text-[#A4B1C2] hover:text-[#F4F7FC]'
                )}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: loc.color }}
                />
                <span className="truncate">{loc.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live local daylight readout */}
      <div className="rounded-xl border border-[#A3D9FF]/16 bg-[#111C2D]/90 p-3.5 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4F7FC]">
              <MapPin className="w-3.5 h-3.5" style={{ color: location.color }} />
              {location.name}
            </div>
            <div className="text-[11px] text-[#6F7F96] mt-0.5">
              {location.cityReference} ·{' '}
              <span className="font-mono">
                {Math.abs(location.latDeg).toFixed(1)}°{location.latDeg >= 0 ? 'N' : 'S'},{' '}
                {Math.abs(location.lonDeg).toFixed(1)}°{location.lonDeg >= 0 ? 'E' : 'W'}
              </span>
            </div>
          </div>

          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-mono font-semibold',
              status.localStatus === 'Day'
                ? 'border-[#F5B955]/45 bg-[#F5B955]/14 text-[#FFD992]'
                : status.localStatus === 'Night'
                  ? 'border-[#55B9F5]/30 bg-[#050914] text-[#A3D9FF]'
                  : 'border-[#FB923C]/40 bg-[#FB923C]/12 text-[#FDBA74]'
            )}
          >
            <StatusIcon className="w-3 h-3" />
            {status.localStatus}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-[11px]">
          <div className="rounded-md bg-[#050914]/65 border border-[#A3D9FF]/10 px-2 py-1.5">
            <div className="text-[9px] uppercase tracking-wider text-[#6F7F96]">Sun Now</div>
            <div className="font-mono font-semibold text-[#F4F7FC] tabular-nums mt-0.5">
              {formatDegrees(status.solarAltitudeDeg)}
            </div>
          </div>
          <div className="rounded-md bg-[#050914]/65 border border-[#A3D9FF]/10 px-2 py-1.5">
            <div className="text-[9px] uppercase tracking-wider text-[#6F7F96]">Noon Peak</div>
            <div className="font-mono font-semibold text-[#FFD992] tabular-nums mt-0.5">
              {formatDegrees(status.noonAltitudeDeg)}
            </div>
          </div>
          <div className="rounded-md bg-[#050914]/65 border border-[#A3D9FF]/10 px-2 py-1.5">
            <div className="text-[9px] uppercase tracking-wider text-[#6F7F96]">Season</div>
            <div className="font-semibold text-[#A3D9FF] mt-0.5">{status.season}</div>
          </div>
        </div>

        <div className="text-[11px] text-[#A4B1C2] leading-relaxed">
          Geometric daylight length:{' '}
          <span className="font-mono text-[#F4F7FC]">
            {formatHoursToHM(status.daylightHours)}
          </span>
          . {learningMode === 'beginner' ? location.noteBeginner : location.noteDeep}
        </div>
      </div>

      {/* Rotation vs Revolution vs Axial Tilt */}
      <div className="space-y-2 pt-2 border-t border-[#A3D9FF]/10">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6F7F96]">
          Don’t Confuse Earth’s Three Motions
        </div>
        <div className="space-y-2">
          {THREE_MOTIONS.map((item) => (
            <div
              key={item.term}
              className="rounded-lg border border-[#A3D9FF]/10 bg-[#0B1220]/75 p-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#F4F7FC]">{item.term}</span>
                <span className="text-[10px] font-mono text-[#A3D9FF]">{item.duration}</span>
              </div>
              <p className="text-[11px] text-[#A4B1C2] mt-1 leading-relaxed">
                {learningMode === 'beginner' ? item.beginner : item.deep}
              </p>
              <div className="text-[10px] font-medium text-[#FFD992] mt-1">→ {item.effect}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
