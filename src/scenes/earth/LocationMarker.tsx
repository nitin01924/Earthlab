import { useMemo } from 'react';
import { Html } from '@react-three/drei';
import { latLonToSpherePosition } from '@/features/seasons/utils/astronomy';
import { SCENE_SCALE } from '@/features/seasons/data/constants';
import type { StudyLocation } from '@/features/seasons/types';

export interface LocationMarkerProps {
  location: StudyLocation;
  radius?: number;
  showLabel?: boolean;
  localStatus?: string;
}

/**
 * Places a pin precisely on Earth's rotating surface mesh at the exact geographic lat/lon.
 * Must be placed inside the same group rotated by `earthRotationY`.
 */
export function LocationMarker({
  location,
  radius = SCENE_SCALE.EARTH_RADIUS,
  showLabel = true,
  localStatus,
}: LocationMarkerProps) {
  const pos = useMemo(
    () => latLonToSpherePosition(location.latDeg, location.lonDeg, radius * 1.032),
    [location.latDeg, location.lonDeg, radius]
  );
  const labelPos = useMemo(
    () => latLonToSpherePosition(location.latDeg, location.lonDeg, radius * 1.18),
    [location.latDeg, location.lonDeg, radius]
  );

  return (
    <group>
      <mesh position={pos}>
        <sphereGeometry args={[0.048, 16, 16]} />
        <meshStandardMaterial
          color={location.color}
          emissive={location.color}
          emissiveIntensity={1.6}
          roughness={0.2}
        />
      </mesh>
      <mesh position={pos}>
        <sphereGeometry args={[0.088, 16, 16]} />
        <meshBasicMaterial color={location.color} transparent opacity={0.28} depthWrite={false} />
      </mesh>

      {showLabel && (
        <Html position={labelPos} center zIndexRange={[8, 0]} style={{ pointerEvents: 'none' }}>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#050914]/92 border border-[#A3D9FF]/35 text-[10px] font-medium text-[#F4F7FC] whitespace-nowrap">
            <span
              className="inline-block w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: location.color }}
            />
            <span>{location.name}</span>
            {localStatus && <span className="font-mono text-[#A3D9FF]">· {localStatus}</span>}
          </div>
        </Html>
      )}
    </group>
  );
}
