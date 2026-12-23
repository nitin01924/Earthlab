import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import { Vector3 } from 'three';
import { SCENE_SCALE } from '@/features/seasons/data/constants';

export interface SunlightRaysProps {
  earthPosition: [number, number, number];
  toSunDirection: [number, number, number];
  highlighted?: boolean;
}

/**
 * Draws parallel sunlight rays arriving at Earth from the Sun direction,
 * visually illustrating direct vs. oblique illumination across latitudes.
 */
export function SunlightRays({
  earthPosition,
  toSunDirection,
  highlighted = false,
}: SunlightRaysProps) {
  const rays = useMemo(() => {
    const dir = new Vector3(...toSunDirection).normalize();
    const up = new Vector3(0, 1, 0);
    const ePos = new Vector3(...earthPosition);

    // 5 vertical ray bands spanning south pole to north pole latitude offsets
    const offsets = [-0.95, -0.48, 0, 0.48, 0.95];
    return offsets.map((yOff) => {
      const start = ePos
        .clone()
        .addScaledVector(dir, SCENE_SCALE.EARTH_RADIUS + 4.2)
        .addScaledVector(up, yOff);
      const hitDist = Math.sqrt(Math.max(0.05, SCENE_SCALE.EARTH_RADIUS * SCENE_SCALE.EARTH_RADIUS - yOff * yOff));
      const end = ePos
        .clone()
        .addScaledVector(dir, hitDist + 0.08)
        .addScaledVector(up, yOff);
      return [
        [start.x, start.y, start.z] as [number, number, number],
        [end.x, end.y, end.z] as [number, number, number],
      ];
    });
  }, [earthPosition, toSunDirection]);

  return (
    <group>
      {rays.map((pts, i) => (
        <Line
          key={i}
          points={pts}
          color={i === 2 ? '#FFE39C' : '#F5B955'}
          opacity={highlighted ? 0.85 : i === 2 ? 0.65 : 0.36}
          transparent
          lineWidth={i === 2 ? 1.8 : 1.15}
          dashed
          dashSize={0.28}
          gapSize={0.18}
        />
      ))}
    </group>
  );
}
