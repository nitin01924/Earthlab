import { useMemo } from 'react';
import { Html, Line } from '@react-three/drei';
import { ASTRONOMY, SCENE_SCALE } from '@/features/seasons/data/constants';

export interface LatitudeGuidesProps {
  radius?: number;
  showEquator?: boolean;
  showTropicCancer?: boolean;
  showTropicCapricorn?: boolean;
  showArcticCircle?: boolean;
  showAntarcticCircle?: boolean;
  showLabels?: boolean;
  highlightLine?: 'equator' | 'cancer' | 'capricorn' | 'arctic' | 'antarctic' | null;
}

function makeLatitudeCircle(
  latDeg: number,
  radius: number,
  segments = 96
): Array<[number, number, number]> {
  const latRad = (latDeg * Math.PI) / 180;
  const r = radius * Math.cos(latRad);
  const y = radius * Math.sin(latRad);
  const pts: Array<[number, number, number]> = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push([r * Math.cos(a), y, r * Math.sin(a)]);
  }
  return pts;
}

export function LatitudeGuides({
  radius = SCENE_SCALE.EARTH_RADIUS * 1.022,
  showEquator = true,
  showTropicCancer = true,
  showTropicCapricorn = true,
  showArcticCircle = true,
  showAntarcticCircle = true,
  showLabels = false,
  highlightLine = null,
}: LatitudeGuidesProps) {
  const definitions = useMemo(
    () => [
      {
        id: 'equator' as const,
        visible: showEquator,
        label: 'Equator · 0°',
        lat: 0,
        color: '#E6EFF9',
        baseOpacity: 0.62,
      },
      {
        id: 'cancer' as const,
        visible: showTropicCancer,
        label: 'Tropic of Cancer · 23.4°N',
        lat: ASTRONOMY.TROPIC_LAT_DEG,
        color: '#F5B955',
        baseOpacity: 0.48,
      },
      {
        id: 'capricorn' as const,
        visible: showTropicCapricorn,
        label: 'Tropic of Capricorn · 23.4°S',
        lat: -ASTRONOMY.TROPIC_LAT_DEG,
        color: '#F2A365',
        baseOpacity: 0.48,
      },
      {
        id: 'arctic' as const,
        visible: showArcticCircle,
        label: 'Arctic Circle · 66.6°N',
        lat: ASTRONOMY.POLAR_CIRCLE_LAT_DEG,
        color: '#7FD2FF',
        baseOpacity: 0.52,
      },
      {
        id: 'antarctic' as const,
        visible: showAntarcticCircle,
        label: 'Antarctic Circle · 66.6°S',
        lat: -ASTRONOMY.POLAR_CIRCLE_LAT_DEG,
        color: '#6BB5E8',
        baseOpacity: 0.52,
      },
    ],
    [showEquator, showTropicCancer, showTropicCapricorn, showArcticCircle, showAntarcticCircle]
  );

  return (
    <group>
      {definitions
        .filter((d) => d.visible)
        .map((d) => {
          const isHighlighted = highlightLine === d.id;
          const pts = makeLatitudeCircle(d.lat, radius);
          const latRad = (d.lat * Math.PI) / 180;
          const labelPos: [number, number, number] = [
            0,
            radius * Math.sin(latRad),
            (radius + 0.08) * Math.cos(latRad),
          ];
          return (
            <group key={d.id}>
              <Line
                points={pts}
                color={isHighlighted ? '#FFF1C2' : d.color}
                opacity={isHighlighted ? 0.95 : d.baseOpacity}
                transparent
                lineWidth={isHighlighted ? 2.2 : d.id === 'equator' ? 1.4 : 1.05}
              />
              {showLabels && isHighlighted && (
                <Html position={labelPos} center zIndexRange={[8, 0]} style={{ pointerEvents: 'none' }}>
                  <div
                    className="px-1.5 py-0.5 rounded bg-[#050914]/90 border text-[9px] font-mono whitespace-nowrap"
                    style={{ borderColor: `${d.color}88`, color: d.color }}
                  >
                    {d.label}
                  </div>
                </Html>
              )}
            </group>
          );
        })}
    </group>
  );
}
