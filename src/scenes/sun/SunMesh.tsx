import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, CanvasTexture, ShaderMaterial, Sprite } from 'three';
import { Html } from '@react-three/drei';
import { SCENE_SCALE } from '@/features/seasons/data/constants';
import { SUN_FRAGMENT_SHADER, SUN_VERTEX_SHADER } from './SunShaders';

export interface SunMeshProps {
  radius?: number;
  segments?: number;
  animate?: boolean;
  showLabel?: boolean;
}

export function SunMesh({
  radius = SCENE_SCALE.SUN_RADIUS,
  segments = 40,
  animate = true,
  showLabel = true,
}: SunMeshProps) {
  const spriteRef = useRef<Sprite>(null);

  const sunMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: SUN_VERTEX_SHADER,
        fragmentShader: SUN_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
        },
      }),
    []
  );

  // Lightweight radial billboard corona texture (disposed on unmount)
  const haloTexture = useMemo(() => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(
        size / 2,
        size / 2,
        size * 0.14,
        size / 2,
        size / 2,
        size * 0.5
      );
      grad.addColorStop(0, 'rgba(255, 224, 150, 0.72)');
      grad.addColorStop(0.28, 'rgba(255, 165, 65, 0.32)');
      grad.addColorStop(0.62, 'rgba(245, 120, 30, 0.08)');
      grad.addColorStop(1, 'rgba(245, 120, 30, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
    return new CanvasTexture(canvas);
  }, []);

  useEffect(() => {
    return () => {
      sunMaterial.dispose();
      haloTexture.dispose();
    };
  }, [sunMaterial, haloTexture]);

  useFrame(({ clock }) => {
    if (animate) {
      sunMaterial.uniforms.uTime.value = clock.getElapsedTime();
    }
  });

  return (
    <group position={[0, 0, 0]}>
      <mesh material={sunMaterial}>
        <sphereGeometry args={[radius, segments, segments]} />
      </mesh>

      {/* Lightweight additive corona glow */}
      <sprite ref={spriteRef} scale={[radius * 4.4, radius * 4.4, 1]}>
        <spriteMaterial
          map={haloTexture}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          opacity={0.9}
        />
      </sprite>

      {showLabel && (
        <Html position={[0, radius + 0.55, 0]} center zIndexRange={[8, 0]} style={{ pointerEvents: 'none' }}>
          <div className="px-2 py-0.5 rounded bg-[#050914]/88 border border-[#F5B955]/45 text-[10px] font-mono font-semibold text-[#FFD992] whitespace-nowrap">
            Sun
          </div>
        </Html>
      )}
    </group>
  );
}
