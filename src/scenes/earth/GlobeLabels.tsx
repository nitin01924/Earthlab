import { useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Group, Vector3 } from 'three';
import { latLonToSpherePosition } from '@/features/seasons/utils/astronomy';
import {
  CONTINENTS,
  FEATURED_COUNTRY_LABELS,
  type ContinentRecord,
  type CountryRecord,
} from '@/features/seasons/utils/worldCountries';

export interface GlobeLabelsProps {
  radius: number;
  countries: CountryRecord[];
  visible: boolean;
  onSelectContinent?: (continent: ContinentRecord) => void;
  onSelectCountry?: (country: CountryRecord) => void;
}

interface LabelItem {
  id: string;
  label: string;
  kind: 'continent' | 'country';
  localPos: Vector3;
  continent?: ContinentRecord;
  country?: CountryRecord;
}

/**
 * Google Earth-style smart 3D Continent & Country labels.
 * - Automatically hides labels on the far side of the planet (zero X-ray clutter!)
 * - Switches smoothly between continent labels (mid-distance) and country labels (close-up).
 */
export function GlobeLabels({
  radius,
  countries,
  visible,
  onSelectContinent,
  onSelectCountry,
}: GlobeLabelsProps) {
  const groupRef = useRef<Group>(null);
  const { camera } = useThree();
  const [visibilityMap, setVisibilityMap] = useState<Record<string, boolean>>({});
  const [showCountries, setShowCountries] = useState(false);
  const tickRef = useRef(0);
  const worldCenter = useMemo(() => new Vector3(), []);
  const worldPt = useMemo(() => new Vector3(), []);
  const normal = useMemo(() => new Vector3(), []);
  const toCam = useMemo(() => new Vector3(), []);

  const items = useMemo<LabelItem[]>(() => {
    const list: LabelItem[] = [];
    for (const c of CONTINENTS) {
      const p = latLonToSpherePosition(c.lat, c.lon, radius * 1.032);
      list.push({
        id: `cont-${c.id}`,
        label: c.name === 'Australia & Oceania' ? 'OCEANIA' : c.name.toUpperCase(),
        kind: 'continent',
        localPos: new Vector3(...p),
        continent: c,
      });
    }
    const featSet = new Set(FEATURED_COUNTRY_LABELS);
    for (const c of countries) {
      if (!featSet.has(c.name)) continue;
      const p = latLonToSpherePosition(c.lat, c.lon, radius * 1.034);
      list.push({
        id: `ctry-${c.id}`,
        label: c.name === 'United States of America' ? 'United States' : c.name,
        kind: 'country',
        localPos: new Vector3(...p),
        country: c,
      });
    }
    return list;
  }, [countries, radius]);

  // Throttle occlusion check (~12Hz) to stay ultra-lightweight on CPU
  useFrame((_, delta) => {
    if (!visible || !groupRef.current) return;
    tickRef.current += delta;
    if (tickRef.current < 0.085) return;
    tickRef.current = 0;

    groupRef.current.getWorldPosition(worldCenter);
    const camDist = camera.position.distanceTo(worldCenter);
    const nearEnough = camDist < radius * 6.5;
    setShowCountries(nearEnough);

    const next: Record<string, boolean> = {};
    for (const item of items) {
      worldPt.copy(item.localPos);
      groupRef.current.localToWorld(worldPt);
      normal.copy(worldPt).sub(worldCenter).normalize();
      toCam.copy(camera.position).sub(worldPt).normalize();
      // Only show labels clearly facing the viewer (front hemisphere)
      next[item.id] = normal.dot(toCam) > 0.24;
    }
    setVisibilityMap(next);
  });

  if (!visible) return null;

  return (
    <group ref={groupRef}>
      {items.map((item) => {
        if (!visibilityMap[item.id]) return null;
        if (item.kind === 'country' && !showCountries) return null;
        if (item.kind === 'continent' && showCountries) return null;

        return (
          <Html
            key={item.id}
            position={item.localPos}
            center
            zIndexRange={[6, 0]}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (item.kind === 'continent' && item.continent) {
                  onSelectContinent?.(item.continent);
                } else if (item.kind === 'country' && item.country) {
                  onSelectCountry?.(item.country);
                }
              }}
              className={
                item.kind === 'continent'
                  ? 'px-1.5 py-0.5 text-[10px] font-display font-semibold tracking-[0.16em] text-[#F4F7FC]/88 hover:text-[#7FD2FF] transition-colors whitespace-nowrap cursor-pointer [text-shadow:0_1px_6px_rgba(5,9,20,0.95)]'
                  : 'px-1.5 py-0.5 rounded text-[10px] font-medium text-[#EBF4FF] hover:text-[#FFD992] transition-colors whitespace-nowrap cursor-pointer [text-shadow:0_1px_6px_rgba(5,9,20,0.98)]'
              }
            >
              {item.label}
            </button>
          </Html>
        );
      })}
    </group>
  );
}
