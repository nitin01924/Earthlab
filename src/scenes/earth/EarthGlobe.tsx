import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader, type ThreeEvent } from '@react-three/fiber';
import {
  AdditiveBlending,
  BackSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  RepeatWrapping,
  ShaderMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
} from 'three';
import {
  ATMOSPHERE_FRAGMENT_SHADER,
  ATMOSPHERE_VERTEX_SHADER,
  CLOUDS_FRAGMENT_SHADER,
  CLOUDS_VERTEX_SHADER,
  EARTH_FRAGMENT_SHADER,
  EARTH_VERTEX_SHADER,
} from './EarthShaders';
import { clamp } from '@/lib/utils';

export interface GlobeGeoPick {
  latDeg: number;
  lonDeg: number;
  screenX: number;
  screenY: number;
}

export interface EarthGlobeProps {
  radius?: number;
  segments?: number;
  textureTier?: 'std' | 'hq';
  sunDirection: [number, number, number];
  rotationY?: number;
  showClouds?: boolean;
  showCityLights?: boolean;
  showAtmosphere?: boolean;
  showBorders?: boolean;
  cloudDriftActive?: boolean;
  atmosphereIntensity?: number;
  ambientBoost?: number;
  onGeoHover?: (pick: GlobeGeoPick | null) => void;
  onGeoClick?: (pick: GlobeGeoPick) => void;
}

/**
 * Converts a local-space intersection point on the Earth mesh to exact geographic (lat, lon)
 * matching Three.js SphereGeometry UV mapping (exact inverse of latLonToSpherePosition).
 */
function localPointToLatLon(localPoint: Vector3): { latDeg: number; lonDeg: number } {
  const n = localPoint.clone().normalize();
  const latDeg = (Math.asin(clamp(n.y, -1, 1)) * 180) / Math.PI;
  const phi = Math.atan2(n.z, -n.x);
  let lonDeg = (phi * 180) / Math.PI - 180;
  while (lonDeg > 180) lonDeg -= 360;
  while (lonDeg < -180) lonDeg += 360;
  return { latDeg, lonDeg };
}

export function EarthGlobe({
  radius = 1.15,
  segments = 64,
  textureTier = 'hq',
  sunDirection,
  rotationY = 0,
  showClouds = true,
  showCityLights = true,
  showAtmosphere = true,
  showBorders = true,
  cloudDriftActive = true,
  atmosphereIntensity = 0.85,
  ambientBoost = 0.04,
  onGeoHover,
  onGeoClick,
}: EarthGlobeProps) {
  const earthMeshRef = useRef<Mesh>(null);
  const cloudMeshRef = useRef<Mesh>(null);
  const cloudOffsetRef = useRef(0);
  const sunVec = useMemo(() => new Vector3(...sunDirection).normalize(), [sunDirection]);

  const dayTextureUrl =
    textureTier === 'hq' ? '/textures/earth-day-hq.jpg' : '/textures/earth-day-std.jpg';

  const [dayMap, nightMap, normalMap, specularMap, cloudMap, bordersMap] = useLoader(TextureLoader, [
    dayTextureUrl,
    '/textures/earth-night-hq.jpg',
    '/textures/earth-normal.jpg',
    '/textures/earth-specular-hq.png',
    '/textures/earth-clouds-smooth.png',
    '/textures/earth-borders.png',
  ]);

  useEffect(() => {
    dayMap.colorSpace = SRGBColorSpace;
    nightMap.colorSpace = SRGBColorSpace;
    bordersMap.colorSpace = SRGBColorSpace;
    for (const tex of [dayMap, nightMap, normalMap, specularMap, cloudMap, bordersMap]) {
      tex.minFilter = LinearMipmapLinearFilter;
      tex.magFilter = LinearFilter;
      tex.anisotropy = 8;
      tex.wrapS = RepeatWrapping;
      tex.needsUpdate = true;
    }
  }, [dayMap, nightMap, normalMap, specularMap, cloudMap, bordersMap]);

  const earthMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: EARTH_VERTEX_SHADER,
        fragmentShader: EARTH_FRAGMENT_SHADER,
        uniforms: {
          uDayMap: { value: dayMap },
          uNightMap: { value: nightMap },
          uNormalMap: { value: normalMap },
          uSpecularMap: { value: specularMap },
          uCloudMap: { value: cloudMap },
          uBordersMap: { value: bordersMap },
          uSunDir: { value: new Vector3(1, 0, 0) },
          uCloudOffsetU: { value: 0 },
          uShowClouds: { value: showClouds ? 1 : 0 },
          uShowCityLights: { value: showCityLights ? 1 : 0 },
          uShowAtmosphere: { value: showAtmosphere ? 1 : 0 },
          uShowBorders: { value: showBorders ? 1 : 0 },
          uAmbientBoost: { value: ambientBoost },
          uNormalStrength: { value: 0.92 },
        },
      }),
    [dayMap, nightMap, normalMap, specularMap, cloudMap, bordersMap]
  );

  const cloudMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: CLOUDS_VERTEX_SHADER,
        fragmentShader: CLOUDS_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uCloudMap: { value: cloudMap },
          uSunDir: { value: new Vector3(1, 0, 0) },
          uOpacity: { value: 0.62 },
        },
      }),
    [cloudMap]
  );

  const atmosphereMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: ATMOSPHERE_VERTEX_SHADER,
        fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: BackSide,
        uniforms: {
          uSunDir: { value: new Vector3(1, 0, 0) },
          uIntensity: { value: atmosphereIntensity },
        },
      }),
    []
  );

  useEffect(() => {
    return () => {
      earthMaterial.dispose();
      cloudMaterial.dispose();
      atmosphereMaterial.dispose();
    };
  }, [earthMaterial, cloudMaterial, atmosphereMaterial]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.08);
    if (showClouds && cloudDriftActive && cloudMeshRef.current) {
      // Independent atmospheric drift (slightly faster eastward than crust rotation)
      const drift = dt * 0.012;
      cloudMeshRef.current.rotation.y += drift;
      cloudOffsetRef.current = (cloudOffsetRef.current + drift / (Math.PI * 2)) % 1;
    }

    earthMaterial.uniforms.uSunDir.value.copy(sunVec);
    earthMaterial.uniforms.uCloudOffsetU.value = cloudOffsetRef.current;
    earthMaterial.uniforms.uShowClouds.value = showClouds ? 1 : 0;
    earthMaterial.uniforms.uShowCityLights.value = showCityLights ? 1 : 0;
    earthMaterial.uniforms.uShowAtmosphere.value = showAtmosphere ? 1 : 0;
    earthMaterial.uniforms.uShowBorders.value = showBorders ? 1 : 0;
    earthMaterial.uniforms.uAmbientBoost.value = ambientBoost;

    cloudMaterial.uniforms.uSunDir.value.copy(sunVec);
    atmosphereMaterial.uniforms.uSunDir.value.copy(sunVec);
    atmosphereMaterial.uniforms.uIntensity.value = atmosphereIntensity;
  });

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!onGeoHover || !earthMeshRef.current) return;
    e.stopPropagation();
    const localPt = earthMeshRef.current.worldToLocal(e.point.clone());
    const { latDeg, lonDeg } = localPointToLatLon(localPt);
    onGeoHover({
      latDeg,
      lonDeg,
      screenX: e.clientX,
      screenY: e.clientY,
    });
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!onGeoClick || !earthMeshRef.current) return;
    e.stopPropagation();
    const localPt = earthMeshRef.current.worldToLocal(e.point.clone());
    const { latDeg, lonDeg } = localPointToLatLon(localPt);
    onGeoClick({
      latDeg,
      lonDeg,
      screenX: e.clientX,
      screenY: e.clientY,
    });
  };

  return (
    <group>
      {/* High-detail NASA Blue Marble / Black Marble Earth surface */}
      <mesh
        ref={earthMeshRef}
        material={earthMaterial}
        rotation={[0, rotationY, 0]}
        onPointerMove={onGeoHover ? handlePointerMove : undefined}
        onPointerOut={onGeoHover ? () => onGeoHover(null) : undefined}
        onClick={onGeoClick ? handleClick : undefined}
      >
        <sphereGeometry args={[radius, segments, segments]} />
      </mesh>

      {/* Independent rotating satellite cloud layer */}
      {showClouds && (
        <mesh
          ref={cloudMeshRef}
          material={cloudMaterial}
          rotation={[0, rotationY, 0]}
          raycast={() => null}
        >
          <sphereGeometry
            args={[radius * 1.012, Math.max(40, segments - 12), Math.max(32, segments - 16)]}
          />
        </mesh>
      )}

      {/* Thin Rayleigh atmospheric limb halo */}
      {showAtmosphere && (
        <mesh material={atmosphereMaterial} raycast={() => null}>
          <sphereGeometry
            args={[radius * 1.075, Math.max(36, segments - 16), Math.max(28, segments - 20)]}
          />
        </mesh>
      )}
    </group>
  );
}
