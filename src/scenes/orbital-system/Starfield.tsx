import { useEffect, useMemo } from 'react';
import { BufferAttribute, BufferGeometry, PointsMaterial } from 'three';

export interface StarfieldProps {
  count?: number;
  radius?: number;
}

export function Starfield({ count = 1800, radius = 90 }: StarfieldProps) {
  const geometry = useMemo(() => {
    const geom = new BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    // Deterministic LCG so starfield stays stable across renders
    let seed = 4219;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967295;
    };

    for (let i = 0; i < count; i++) {
      const u = rand();
      const v = rand();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = radius + rand() * 35;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      // Subtle spectral variation: blue-white, crisp white, warm pale amber
      const temp = rand();
      const brightness = 0.45 + rand() * 0.55;
      if (temp < 0.28) {
        colors[i * 3] = 0.72 * brightness;
        colors[i * 3 + 1] = 0.85 * brightness;
        colors[i * 3 + 2] = 1.0 * brightness;
      } else if (temp > 0.86) {
        colors[i * 3] = 1.0 * brightness;
        colors[i * 3 + 1] = 0.88 * brightness;
        colors[i * 3 + 2] = 0.7 * brightness;
      } else {
        colors[i * 3] = 0.92 * brightness;
        colors[i * 3 + 1] = 0.95 * brightness;
        colors[i * 3 + 2] = 1.0 * brightness;
      }
    }

    geom.setAttribute('position', new BufferAttribute(positions, 3));
    geom.setAttribute('color', new BufferAttribute(colors, 3));
    return geom;
  }, [count, radius]);

  const material = useMemo(
    () =>
      new PointsMaterial({
        size: 0.22,
        vertexColors: true,
        transparent: true,
        opacity: 0.78,
        sizeAttenuation: true,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return <points geometry={geometry} material={material} />;
}
