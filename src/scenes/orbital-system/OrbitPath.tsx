import { useMemo } from 'react';
import { Html, Line } from '@react-three/drei';
import { SEASONAL_EVENTS } from '@/features/seasons/data/seasonalEvents';
import { ASTRONOMY } from '@/features/seasons/data/constants';
import { computeOrbitalState, generateOrbitPoints } from '@/features/seasons/utils/astronomy';
import type { LearningMode, SeasonalEventId } from '@/features/seasons/types';

export interface OrbitPathProps {
  showLabels?: boolean;
  activeEventId?: SeasonalEventId;
  learningMode?: LearningMode;
  onSelectEvent?: (id: SeasonalEventId) => void;
  highlighted?: boolean;
}

export function OrbitPath({
  showLabels = true,
  activeEventId,
  learningMode = 'beginner',
  onSelectEvent,
  highlighted = false,
}: OrbitPathProps) {
  const orbitPoints = useMemo(() => generateOrbitPoints(192), []);

  const eventPositions = useMemo(
    () =>
      SEASONAL_EVENTS.map((ev) => ({
        ...ev,
        pos: computeOrbitalState(ev.dayOfYear).earthPosition,
      })),
    []
  );

  const perihelionPos = useMemo(() => computeOrbitalState(ASTRONOMY.PERIHELION_DAY).earthPosition, []);
  const aphelionPos = useMemo(() => computeOrbitalState(ASTRONOMY.APHELION_DAY).earthPosition, []);

  return (
    <group>
      {/* Orbital ellipse ring */}
      <Line
        points={orbitPoints}
        color={highlighted ? '#7FD2FF' : '#55B9F5'}
        opacity={highlighted ? 0.72 : 0.34}
        transparent
        lineWidth={highlighted ? 2 : 1.25}
      />

      {/* Four seasonal event markers */}
      {eventPositions.map((ev) => {
        const isActive = activeEventId === ev.id;
        return (
          <group key={ev.id} position={ev.pos}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelectEvent?.(ev.id);
              }}
            >
              <sphereGeometry args={[isActive ? 0.17 : 0.12, 16, 16]} />
              <meshStandardMaterial
                color={isActive ? '#FFD992' : '#A3D9FF'}
                emissive={isActive ? '#F5B955' : '#55B9F5'}
                emissiveIntensity={isActive ? 1.5 : 0.65}
              />
            </mesh>
            {showLabels && !isActive && (
              <Html
                position={[0, -0.62, 0]}
                center
                zIndexRange={[7, 0]}
              >
                <button
                  type="button"
                  onClick={() => onSelectEvent?.(ev.id)}
                  className="px-2 py-0.5 rounded border text-[10px] font-mono whitespace-nowrap transition-colors cursor-pointer bg-[#050914]/88 border-[#A3D9FF]/22 text-[#A4B1C2] hover:text-[#F4F7FC] hover:border-[#55B9F5]/55"
                >
                  {ev.shortName} · {ev.approxDate}
                </button>
              </Html>
            )}
            {showLabels && isActive && (
              <Html
                position={[0, -2.65, 0]}
                center
                zIndexRange={[7, 0]}
              >
                <button
                  type="button"
                  onClick={() => onSelectEvent?.(ev.id)}
                  className="px-2 py-0.5 rounded border text-[10px] font-mono whitespace-nowrap transition-colors cursor-pointer bg-[#111C2D]/95 border-[#F5B955]/70 text-[#FFD992]"
                >
                  {ev.shortName} · {ev.approxDate}
                </button>
              </Html>
            )}
          </group>
        );
      })}

      {/* Perihelion & Aphelion indicators in Deep Learning mode */}
      {learningMode === 'deep' && showLabels && (
        <>
          <group position={perihelionPos}>
            <mesh>
              <octahedronGeometry args={[0.1, 0]} />
              <meshBasicMaterial color="#F5B955" />
            </mesh>
            <Html position={[0, 0.45, 0]} center zIndexRange={[6, 0]} style={{ pointerEvents: 'none' }}>
              <div className="px-1.5 py-0.5 rounded bg-[#050914]/90 border border-[#F5B955]/35 text-[9px] font-mono text-[#FFD992] whitespace-nowrap">
                Perihelion (~Jan 3 · 147.1M km)
              </div>
            </Html>
          </group>
          <group position={aphelionPos}>
            <mesh>
              <octahedronGeometry args={[0.1, 0]} />
              <meshBasicMaterial color="#55B9F5" />
            </mesh>
            <Html position={[0, 0.45, 0]} center zIndexRange={[6, 0]} style={{ pointerEvents: 'none' }}>
              <div className="px-1.5 py-0.5 rounded bg-[#050914]/90 border border-[#55B9F5]/35 text-[9px] font-mono text-[#A3D9FF] whitespace-nowrap">
                Aphelion (~Jul 4 · 152.1M km)
              </div>
            </Html>
          </group>
        </>
      )}
    </group>
  );
}
