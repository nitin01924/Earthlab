import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Group } from 'three';
import { EarthGlobe, type GlobeGeoPick } from './EarthGlobe';
import { CountryHighlight } from './CountryHighlight';
import { GlobeLabels } from './GlobeLabels';
import { Starfield } from '@/scenes/orbital-system/Starfield';
import { ASTRONOMY } from '@/features/seasons/data/constants';
import {
  findCountryAtLatLon,
  loadCountries,
  type ContinentRecord,
  type CountryRecord,
} from '@/features/seasons/utils/worldCountries';
import { useWebGLSupport } from '@/hooks/useWebGLSupport';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { usePageVisible } from '@/hooks/usePageVisible';
import { useQualityPreset } from '@/hooks/useQualityPreset';
import { WebGLFallback } from '@/components/shared/WebGLFallback';
import { ErrorBoundary } from '@/app/providers/ErrorBoundary';

function HeroEarthScene({
  animate,
  countries,
  highlightedCountry,
  onGeoHover,
  onGeoClick,
  onSelectContinent,
  onSelectCountry,
}: {
  animate: boolean;
  countries: CountryRecord[];
  highlightedCountry: CountryRecord | null;
  onGeoHover: (pick: GlobeGeoPick | null) => void;
  onGeoClick: (pick: GlobeGeoPick) => void;
  onSelectContinent: (c: ContinentRecord) => void;
  onSelectCountry: (c: CountryRecord) => void;
}) {
  const spinRef = useRef<Group>(null);
  const quality = useQualityPreset();

  useFrame((_, delta) => {
    if (animate && spinRef.current && !highlightedCountry) {
      spinRef.current.rotation.y += delta * 0.055;
    }
  });

  return (
    <>
      <Starfield count={Math.min(quality.starCount, 1400)} radius={42} />

      {/* Earth tilted at true 23.44° obliquity */}
      <group rotation={[0, 0, -ASTRONOMY.AXIAL_TILT_RAD]}>
        <group ref={spinRef} rotation={[0, -2.55, 0]}>
          <EarthGlobe
            radius={2.08}
            segments={quality.earthSegments}
            textureTier={quality.textureTier}
            sunDirection={[0.78, 0.22, 0.58]}
            showClouds={quality.enableClouds}
            showCityLights
            showAtmosphere
            showBorders
            cloudDriftActive={animate}
            atmosphereIntensity={0.92}
            ambientBoost={0.08}
            onGeoHover={onGeoHover}
            onGeoClick={onGeoClick}
          />
          {highlightedCountry && (
            <CountryHighlight
              country={highlightedCountry}
              radius={2.08}
              color="#7FD2FF"
            />
          )}
          <GlobeLabels
            radius={2.08}
            countries={countries}
            visible
            onSelectContinent={onSelectContinent}
            onSelectCountry={onSelectCountry}
          />
        </group>

        {/* Subtle minimalist axis pole indicator */}
        <mesh>
          <cylinderGeometry args={[0.01, 0.01, 5.1, 12]} />
          <meshBasicMaterial color="#A3D9FF" transparent opacity={0.26} />
        </mesh>
      </group>

      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={3.2}
        maxDistance={9.5}
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.5}
      />
    </>
  );
}

export function HeroEarthCanvas() {
  const webglSupported = useWebGLSupport();
  const reducedMotion = useReducedMotion();
  const pageVisible = usePageVisible();
  const quality = useQualityPreset();

  const [countries, setCountries] = useState<CountryRecord[]>([]);
  const [hoverGeo, setHoverGeo] = useState<GlobeGeoPick | null>(null);
  const [selected, setSelected] = useState<
    | { kind: 'country'; country: CountryRecord }
    | { kind: 'continent'; continent: ContinentRecord }
    | null
  >(null);

  useEffect(() => {
    void loadCountries().then(setCountries);
  }, []);

  if (!webglSupported) {
    return (
      <WebGLFallback
        compact
        title="EarthLab 3D Globe"
        description="Explore Earth’s 23.44° axial tilt and seasons in the interactive simulator."
      />
    );
  }

  const hoverCountry = hoverGeo ? findCountryAtLatLon(hoverGeo.latDeg, hoverGeo.lonDeg) : null;
  const highlighted =
    selected?.kind === 'country' ? selected.country : hoverCountry;

  return (
    <ErrorBoundary
      fallback={
        <WebGLFallback
          compact
          title="EarthLab 3D Globe"
          description="WebGL rendering is unavailable on this device. Launch the simulator to explore astronomical data and guides."
        />
      }
    >
      <div
        className="relative w-full h-full min-h-[340px] sm:min-h-[440px] lg:min-h-[540px]"
        aria-label="Interactive Google Earth-inspired 3D globe with continents, countries, borders, and live NASA imagery"
      >
        <Canvas
          camera={{ position: [0, 0.35, 5.75], fov: 43, near: 0.1, far: 150 }}
          dpr={quality.dpr}
          gl={{ antialias: quality.antialias, powerPreference: 'high-performance', alpha: true }}
          frameloop={pageVisible ? 'always' : 'demand'}
        >
          <Suspense fallback={null}>
            <HeroEarthScene
              animate={!reducedMotion && pageVisible}
              countries={countries}
              highlightedCountry={highlighted}
              onGeoHover={setHoverGeo}
              onGeoClick={(pick) => {
                const c = findCountryAtLatLon(pick.latDeg, pick.lonDeg);
                if (c) setSelected({ kind: 'country', country: c });
              }}
              onSelectContinent={(continent) => setSelected({ kind: 'continent', continent })}
              onSelectCountry={(country) => setSelected({ kind: 'country', country })}
            />
          </Suspense>
        </Canvas>

        {/* Pinned or Hovered Continent / Country Card */}
        {(selected || hoverCountry) && (
          <div className="absolute top-3 right-3 rounded-xl border border-[#7FD2FF]/30 bg-[#050914]/90 backdrop-blur-md px-3.5 py-2.5 text-[11px] max-w-[260px] shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[9px] font-mono uppercase tracking-wider text-[#7FD2FF]">
                  {selected?.kind === 'continent'
                    ? `Continent · ${selected.continent.countries}`
                    : `${(selected?.country ?? hoverCountry)!.continent}${(selected?.country ?? hoverCountry)!.capital ? ` · ${(selected?.country ?? hoverCountry)!.capital}` : ''}`}
                </div>
                <div className="text-sm font-bold text-[#F4F7FC] leading-tight mt-0.5">
                  {selected?.kind === 'continent'
                    ? selected.continent.name
                    : (selected?.country ?? hoverCountry)!.name === 'United States of America'
                      ? 'United States'
                      : (selected?.country ?? hoverCountry)!.name}
                </div>
              </div>
              {selected && (
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="text-[#6F7F96] hover:text-[#F4F7FC] text-xs cursor-pointer"
                  aria-label="Clear selection"
                >
                  ×
                </button>
              )}
            </div>
            <p className="text-[11px] text-[#B8C7DB] mt-1.5 leading-snug">
              {selected?.kind === 'continent'
                ? selected.continent.summary
                : (selected?.country ?? hoverCountry)!.summary}
            </p>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
