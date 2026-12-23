import { Info } from 'lucide-react';
import { ASTRONOMY } from '@/features/seasons/data/constants';

export interface ScaleNoticeProps {
  compact?: boolean;
}

export function ScaleNotice({ compact = false }: ScaleNoticeProps) {
  return (
    <div
      className="flex items-start gap-2 rounded-lg border border-[#F5B955]/20 bg-[#0B1220]/90 px-3 py-2 text-[11px] text-[#A4B1C2] leading-snug"
      role="note"
    >
      <Info className="w-3.5 h-3.5 text-[#F5B955] shrink-0 mt-0.5" />
      <span>
        <strong className="text-[#FFD992] font-medium">Educational scale:</strong>{' '}
        {compact ? (
          'Sizes & distances are compressed for visibility. Tilt (23.44°) and solar angles are accurate.'
        ) : (
          <>
            Planet sizes and distances are compressed for visibility — in reality the Sun is ~109× wider
            than Earth ({(ASTRONOMY.SUN_DIAMETER_KM / 1e6).toFixed(2)}M km vs.{' '}
            {ASTRONOMY.EARTH_DIAMETER_KM.toLocaleString()} km) and orbits at ~149.6M km (1 AU). Axial
            tilt ({ASTRONOMY.AXIAL_TILT_DEG.toFixed(2)}°), orbital eccentricity (
            {ASTRONOMY.ORBITAL_ECCENTRICITY.toFixed(4)}), and solar declination are accurately modeled.
          </>
        )}
      </span>
    </div>
  );
}
