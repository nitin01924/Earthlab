import { DoubleSide } from 'three';
import { SCENE_SCALE } from '@/features/seasons/data/constants';

export interface OrbitalPlaneDiscProps {
  visible?: boolean;
  showEquatorialPlane?: boolean;
}

/**
 * Renders the subtle ecliptic orbital plane disc (XZ plane at y = 0)
 * so learners can clearly contrast it against Earth's 23.44° tilted equatorial plane.
 */
export function OrbitalPlaneDisc({ visible = false }: OrbitalPlaneDiscProps) {
  if (!visible) return null;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
      <ringGeometry args={[SCENE_SCALE.SUN_RADIUS + 0.6, SCENE_SCALE.ORBIT_SEMI_MAJOR_AXIS + 0.5, 96]} />
      <meshBasicMaterial
        color="#55B9F5"
        transparent
        opacity={0.055}
        side={DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * Renders a restrained tilted disc aligned with Earth's Equator (inside Earth's tilted group)
 * so learners see why the Equatorial Plane differs from the Orbital Plane by 23.44°.
 */
export function EquatorialPlaneRing({ radius = SCENE_SCALE.EARTH_RADIUS * 1.48 }: { radius?: number }) {
  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <ringGeometry args={[SCENE_SCALE.EARTH_RADIUS * 1.06, radius, 72]} />
        <meshBasicMaterial
          color="#FFD992"
          transparent
          opacity={0.14}
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh>
        <ringGeometry args={[radius - 0.014, radius, 72]} />
        <meshBasicMaterial
          color="#FFD992"
          transparent
          opacity={0.55}
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
