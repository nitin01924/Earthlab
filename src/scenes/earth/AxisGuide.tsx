import { Html } from '@react-three/drei';
import { SCENE_SCALE } from '@/features/seasons/data/constants';

export interface AxisGuideProps {
  halfLength?: number;
  showLabels?: boolean;
  highlighted?: boolean;
}

/**
 * Renders Earth's rotational axis rod along the local Y axis of the tilted Earth frame.
 * Because the parent frame tilts by -23.4393° around Z, the axis stays fixed in inertial space.
 */
export function AxisGuide({
  halfLength = SCENE_SCALE.AXIS_HALF_LENGTH,
  showLabels = true,
  highlighted = false,
}: AxisGuideProps) {
  const rodColor = highlighted ? '#7FD2FF' : '#E2EEFA';
  const emissive = highlighted ? '#55B9F5' : '#55B9F5';

  return (
    <group>
      {/* Main polar axis rod */}
      <mesh>
        <cylinderGeometry args={[0.022, 0.022, halfLength * 2, 16]} />
        <meshStandardMaterial
          color={rodColor}
          emissive={emissive}
          emissiveIntensity={highlighted ? 1.4 : 0.45}
          roughness={0.3}
        />
      </mesh>

      {/* North Pole cone tip */}
      <mesh position={[0, halfLength + 0.08, 0]}>
        <coneGeometry args={[0.075, 0.22, 16]} />
        <meshStandardMaterial
          color="#A3D9FF"
          emissive="#55B9F5"
          emissiveIntensity={highlighted ? 1.6 : 0.7}
          roughness={0.25}
        />
      </mesh>

      {/* South Pole cap */}
      <mesh position={[0, -halfLength, 0]}>
        <sphereGeometry args={[0.052, 12, 12]} />
        <meshStandardMaterial
          color="#8BA4C0"
          emissive="#55B9F5"
          emissiveIntensity={0.3}
          roughness={0.35}
        />
      </mesh>

      {showLabels && (
        <>
          <Html
            position={[0, halfLength + 0.34, 0]}
            center
            zIndexRange={[8, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div className="px-2 py-0.5 rounded bg-[#050914]/90 border border-[#55B9F5]/45 text-[10px] font-mono font-semibold text-[#A3D9FF] whitespace-nowrap shadow-sm">
              North Pole
            </div>
          </Html>
          <Html
            position={[0, -halfLength - 0.26, 0]}
            center
            zIndexRange={[8, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div className="px-2 py-0.5 rounded bg-[#050914]/85 border border-[#A3D9FF]/25 text-[10px] font-mono text-[#A4B1C2] whitespace-nowrap">
              South Pole
            </div>
          </Html>
        </>
      )}
    </group>
  );
}
