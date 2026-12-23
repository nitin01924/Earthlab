import { useMemo } from 'react';
import { Globe2, MapPin, Navigation, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useSeasonsStore } from '../store/useSeasonsStore';
import {
  computeDaylightHours,
  computeNoonSolarAltitude,
  computeOrbitalState,
  evaluateLocationSolarStatus,
} from '../utils/astronomy';
import { formatDegrees, formatHoursToHM } from '@/lib/utils';
import type { ContinentRecord, CountryRecord } from '../utils/worldCountries';

export interface FocusedPlace {
  kind: 'country' | 'continent';
  country?: CountryRecord;
  continent?: ContinentRecord;
}

export interface PlaceKnowledgeCardProps {
  place: FocusedPlace | null;
  onClose: () => void;
  onFlyTo: (lat: number, lon: number) => void;
}

export function PlaceKnowledgeCard({ place, onClose, onFlyTo }: PlaceKnowledgeCardProps) {
  const dayOfYear = useSeasonsStore((s) => s.dayOfYear);
  const earthRotationY = useSeasonsStore((s) => s.earthRotationY);
  const isExperienceActive = useSeasonsStore((s) => s.isExperienceActive);

  const orbital = useMemo(() => computeOrbitalState(dayOfYear), [dayOfYear]);

  if (!place || isExperienceActive) return null;

  const isCountry = place.kind === 'country' && place.country;
  const name = isCountry
    ? place.country!.name === 'United States of America'
      ? 'United States'
      : place.country!.name
    : place.continent!.name;
  const lat = isCountry ? place.country!.lat : place.continent!.lat;
  const lon = isCountry ? place.country!.lon : place.continent!.lon;
  const summary = isCountry ? place.country!.summary : place.continent!.summary;

  const solar = evaluateLocationSolarStatus(lat, lon, earthRotationY, orbital);
  const daylight = computeDaylightHours(lat, orbital.solarDeclinationDeg);
  const noonPeak = computeNoonSolarAltitude(lat, orbital.solarDeclinationDeg);

  return (
    <AnimatePresence>
      <motion.aside
        key={`${place.kind}-${name}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.2 }}
        className="pointer-events-auto absolute bottom-[96px] lg:bottom-4 left-3 z-25 w-[calc(100%-1.5rem)] sm:w-[320px] rounded-xl border border-[#7FD2FF]/35 bg-[#070E1D]/94 backdrop-blur-md p-4 shadow-2xl space-y-3"
        aria-label={`Information about ${name}`}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#7FD2FF]">
              {isCountry ? <MapPin className="w-3 h-3" /> : <Globe2 className="w-3 h-3" />}
              {isCountry ? `Country · ${place.country!.continent}` : 'Continent'}
            </div>
            <h3 className="font-display text-lg font-bold text-[#F4F7FC] leading-tight mt-0.5">
              {name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close location card"
            className="p-1 rounded-md text-[#6F7F96] hover:text-[#F4F7FC] hover:bg-[#111C2D] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Geographic Facts */}
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          {isCountry && place.country!.capital && (
            <div className="rounded-lg bg-[#050914]/70 border border-[#A3D9FF]/12 px-2.5 py-1.5">
              <div className="text-[9px] uppercase tracking-wider text-[#6F7F96]">Capital</div>
              <div className="font-medium text-[#F4F7FC] truncate">{place.country!.capital}</div>
            </div>
          )}
          {!isCountry && (
            <div className="rounded-lg bg-[#050914]/70 border border-[#A3D9FF]/12 px-2.5 py-1.5">
              <div className="text-[9px] uppercase tracking-wider text-[#6F7F96]">Countries</div>
              <div className="font-medium text-[#F4F7FC]">{place.continent!.countries}</div>
            </div>
          )}
          <div className="rounded-lg bg-[#050914]/70 border border-[#A3D9FF]/12 px-2.5 py-1.5">
            <div className="text-[9px] uppercase tracking-wider text-[#6F7F96]">Coordinates</div>
            <div className="font-mono text-[#A3D9FF] tabular-nums">
              {Math.abs(lat).toFixed(1)}°{lat >= 0 ? 'N' : 'S'}, {Math.abs(lon).toFixed(1)}°
              {lon >= 0 ? 'E' : 'W'}
            </div>
          </div>
          {(isCountry ? place.country!.pop : place.continent!.pop) && (
            <div className="rounded-lg bg-[#050914]/70 border border-[#A3D9FF]/12 px-2.5 py-1.5">
              <div className="text-[9px] uppercase tracking-wider text-[#6F7F96]">Population</div>
              <div className="font-mono text-[#F4F7FC]">
                {isCountry ? place.country!.pop : place.continent!.pop}
              </div>
            </div>
          )}
          {(isCountry ? place.country!.area : place.continent!.area) && (
            <div className="rounded-lg bg-[#050914]/70 border border-[#A3D9FF]/12 px-2.5 py-1.5">
              <div className="text-[9px] uppercase tracking-wider text-[#6F7F96]">Area</div>
              <div className="font-mono text-[#F4F7FC]">
                {isCountry ? place.country!.area : place.continent!.area}
              </div>
            </div>
          )}
        </div>

        <p className="text-xs text-[#C7D4E5] leading-relaxed">{summary}</p>

        {/* Live Solar Metrics */}
        <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-[#A3D9FF]/12 text-[10px]">
          <div>
            <div className="text-[#6F7F96] uppercase">Season</div>
            <div className="font-semibold text-[#FFD992] mt-0.5">{solar.season}</div>
          </div>
          <div>
            <div className="text-[#6F7F96] uppercase">Daylight</div>
            <div className="font-mono text-[#F4F7FC] mt-0.5">{formatHoursToHM(daylight)}</div>
          </div>
          <div>
            <div className="text-[#6F7F96] uppercase">Noon Sun</div>
            <div className="font-mono text-[#A3D9FF] mt-0.5">{formatDegrees(noonPeak)}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onFlyTo(lat, lon)}
          className="w-full inline-flex items-center justify-center gap-1.5 h-8 rounded-lg bg-[#55B9F5]/20 hover:bg-[#55B9F5]/30 border border-[#55B9F5]/50 text-xs font-semibold text-[#A3D9FF] transition-colors cursor-pointer"
        >
          <Navigation className="w-3.5 h-3.5" />
          Fly Camera to {name}
        </button>
      </motion.aside>
    </AnimatePresence>
  );
}
