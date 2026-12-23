import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import { latLonToSpherePosition } from '@/features/seasons/utils/astronomy';
import type { CountryRecord } from '@/features/seasons/utils/worldCountries';

export interface CountryHighlightProps {
  country: CountryRecord;
  radius: number;
  color?: string;
}

/**
 * Draws a crisp glowing 3D border outline hugging the exact polygon boundary
 * of the focused country on Earth's rotating surface (Google Earth style).
 */
export function CountryHighlight({
  country,
  radius,
  color = '#7FD2FF',
}: CountryHighlightProps) {
  const polylines = useMemo(() => {
    const liftR = radius * 1.015;
    const lines: Array<Array<[number, number, number]>> = [];
    for (const ring of country.rings) {
      if (ring.length < 3) continue;
      let current: Array<[number, number, number]> = [];
      for (let i = 0; i < ring.length; i++) {
        const [lon, lat] = ring[i];
        if (i > 0 && Math.abs(lon - ring[i - 1][0]) > 180) {
          if (current.length >= 2) lines.push(current);
          current = [];
        }
        current.push(latLonToSpherePosition(lat, lon, liftR));
      }
      if (current.length >= 2) lines.push(current);
    }
    return lines;
  }, [country, radius]);

  return (
    <group>
      {polylines.map((pts, i) => (
        <Line
          key={`${country.id}-${i}`}
          points={pts}
          color={color}
          transparent
          opacity={0.95}
          lineWidth={2.2}
        />
      ))}
    </group>
  );
}
