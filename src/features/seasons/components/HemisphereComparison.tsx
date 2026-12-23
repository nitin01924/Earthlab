import { useMemo } from 'react';
import { Sun, Snowflake, Sprout, Leaf } from 'lucide-react';
import { useSeasonsStore } from '../store/useSeasonsStore';
import {
  computeDaylightHours,
  computeNoonSolarAltitude,
  computeOrbitalState,
} from '../utils/astronomy';
import { formatHoursToHM, formatDegrees, cn } from '@/lib/utils';
import type { Hemisphere, SeasonName } from '../types';

const SEASON_ICONS: Record<SeasonName, typeof Sun> = {
  Summer: Sun,
  Winter: Snowflake,
  Spring: Sprout,
  Autumn: Leaf,
};

const SEASON_COLORS: Record<SeasonName, string> = {
  Summer: 'text-[#FFD992] border-[#F5B955]/35 bg-[#F5B955]/10',
  Winter: 'text-[#A3D9FF] border-[#55B9F5]/35 bg-[#55B9F5]/10',
  Spring: 'text-[#86EFAC] border-[#34D399]/35 bg-[#34D399]/10',
  Autumn: 'text-[#FDBA74] border-[#FB923C]/35 bg-[#FB923C]/10',
};

function getAngleDescription(declination: number, hemi: Hemisphere): string {
  const effective = hemi === 'northern' ? declination : -declination;
  if (effective > 10) return 'High-angle, concentrated sunlight';
  if (effective > 2) return 'Rising sunlight angle, warming days';
  if (effective >= -2) return 'Balanced angle across both hemispheres';
  if (effective > -10) return 'Lower sunlight angle, cooling days';
  return 'Low oblique angle, spread energy';
}

export function HemisphereComparison() {
  const dayOfYear = useSeasonsStore((s) => s.dayOfYear);
  const selectedHemisphere = useSeasonsStore((s) => s.selectedHemisphere);
  const setSelectedHemisphere = useSeasonsStore((s) => s.setSelectedHemisphere);
  const learningMode = useSeasonsStore((s) => s.learningMode);

  const orbital = useMemo(() => computeOrbitalState(dayOfYear), [dayOfYear]);

  // Representative comparison: India (~21.15°N) vs. Australia (~23.70°S)
  const indiaDaylight = computeDaylightHours(21.15, orbital.solarDeclinationDeg);
  const australiaDaylight = computeDaylightHours(-23.7, orbital.solarDeclinationDeg);
  const indiaNoon = computeNoonSolarAltitude(21.15, orbital.solarDeclinationDeg);
  const australiaNoon = computeNoonSolarAltitude(-23.7, orbital.solarDeclinationDeg);

  // Mid-latitude comparison (40°N vs 40°S)
  const northMidDaylight = computeDaylightHours(40, orbital.solarDeclinationDeg);
  const southMidDaylight = computeDaylightHours(-40, orbital.solarDeclinationDeg);

  const cards: Array<{
    id: Hemisphere;
    label: string;
    refCity: string;
    season: SeasonName;
    refDaylight: number;
    refNoon: number;
    midDaylight: number;
  }> = [
    {
      id: 'northern',
      label: 'Northern Hemisphere',
      refCity: 'India (21.2°N)',
      season: orbital.northernSeason,
      refDaylight: indiaDaylight,
      refNoon: indiaNoon,
      midDaylight: northMidDaylight,
    },
    {
      id: 'southern',
      label: 'Southern Hemisphere',
      refCity: 'Australia (23.7°S)',
      season: orbital.southernSeason,
      refDaylight: australiaDaylight,
      refNoon: australiaNoon,
      midDaylight: southMidDaylight,
    },
  ];

  return (
    <div className="space-y-3">
      {/* Hemisphere selector */}
      <div className="grid grid-cols-2 gap-1.5" role="tablist" aria-label="Select focus hemisphere">
        {cards.map((c) => {
          const active = selectedHemisphere === c.id;
          return (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedHemisphere(c.id)}
              className={cn(
                'rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer',
                active
                  ? 'bg-[#55B9F5]/16 border-[#55B9F5]/55 text-[#F4F7FC]'
                  : 'bg-[#0B1220] border-[#A3D9FF]/12 text-[#A4B1C2] hover:text-[#F4F7FC]'
              )}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Side-by-side cards */}
      <div className="grid grid-cols-1 gap-2.5">
        {cards.map((card) => {
          const Icon = SEASON_ICONS[card.season];
          const isFocused = selectedHemisphere === card.id;
          return (
            <div
              key={card.id}
              className={cn(
                'rounded-xl border p-3.5 transition-colors',
                isFocused
                  ? 'bg-[#111C2D] border-[#55B9F5]/40'
                  : 'bg-[#0B1220]/75 border-[#A3D9FF]/12'
              )}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div>
                  <div className="text-xs font-semibold text-[#F4F7FC]">{card.label}</div>
                  <div className="text-[11px] text-[#6F7F96]">{card.refCity}</div>
                </div>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                    SEASON_COLORS[card.season]
                  )}
                >
                  <Icon className="w-3 h-3" />
                  {card.season}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-md bg-[#050914]/65 border border-[#A3D9FF]/10 px-2.5 py-1.5">
                  <div className="text-[#6F7F96] text-[10px] uppercase tracking-wider">
                    Daylight
                  </div>
                  <div className="font-mono font-semibold text-[#F4F7FC] mt-0.5 tabular-nums">
                    {formatHoursToHM(card.refDaylight)}
                  </div>
                </div>
                <div className="rounded-md bg-[#050914]/65 border border-[#A3D9FF]/10 px-2.5 py-1.5">
                  <div className="text-[#6F7F96] text-[10px] uppercase tracking-wider">
                    Noon Sun Angle
                  </div>
                  <div className="font-mono font-semibold text-[#A3D9FF] mt-0.5 tabular-nums">
                    {formatDegrees(card.refNoon)}
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-[#A4B1C2] mt-2 leading-relaxed">
                {getAngleDescription(orbital.solarDeclinationDeg, card.id)}
                {learningMode === 'deep' && (
                  <>
                    {' '}
                    At 40°{card.id === 'northern' ? 'N' : 'S'}, geometric daylight is{' '}
                    <span className="font-mono text-[#F4F7FC]">
                      {formatHoursToHM(card.midDaylight)}
                    </span>
                    .
                  </>
                )}
              </p>
            </div>
          );
        })}
      </div>

      {/* Explicit India vs Australia takeaway */}
      <div className="rounded-lg border border-[#A3D9FF]/12 bg-[#0B1220]/70 p-3 text-[11px] text-[#A4B1C2] leading-relaxed">
        <strong className="text-[#F4F7FC]">India vs. Australia:</strong> Because India lies north of
        the equator ({orbital.northernSeason}) and Australia lies south ({orbital.southernSeason}),
        one tilts toward the Sun whenever the other tilts away.
      </div>
    </div>
  );
}
