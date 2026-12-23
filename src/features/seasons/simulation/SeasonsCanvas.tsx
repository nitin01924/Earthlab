import { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { SeasonsScene } from './SeasonsScene';
import type { GlobeGeoPick } from '@/scenes/earth/EarthGlobe';
import { useSeasonsStore } from '../store/useSeasonsStore';
import {
  findCountryAtLatLon,
  loadCountries,
  type ContinentRecord,
  type CountryRecord,
} from '../utils/worldCountries';
import { identifyGeoRegion } from '../utils/geoRegions';
import {
  PlaceKnowledgeCard,
  type FocusedPlace,
} from '../components/PlaceKnowledgeCard';
import { GlobeSearchBar } from '../components/GlobeSearchBar';
import { useWebGLSupport } from '@/hooks/useWebGLSupport';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { usePageVisible } from '@/hooks/usePageVisible';
import { useQualityPreset } from '@/hooks/useQualityPreset';
import { WebGLFallback } from '@/components/shared/WebGLFallback';
import { ErrorBoundary } from '@/app/providers/ErrorBoundary';

export function SeasonsCanvas() {
  const webglSupported = useWebGLSupport();
  const reducedMotion = useReducedMotion();
  const pageVisible = usePageVisible();
  const quality = useQualityPreset();

  const [countries, setCountries] = useState<CountryRecord[]>([]);
  const [hoverPick, setHoverPick] = useState<GlobeGeoPick | null>(null);
  const [focusedPlace, setFocusedPlace] = useState<FocusedPlace | null>(null);

  const setEarthSelected = useSeasonsStore((s) => s.setEarthSelected);
  const requestFlyTo = useSeasonsStore((s) => s.requestFlyTo);
  const isExperienceActive = useSeasonsStore((s) => s.isExperienceActive);

  useEffect(() => {
    void loadCountries().then((data) => setCountries(data));
  }, []);

  if (!webglSupported) {
    return (
      <WebGLFallback
        title="Seasons 3D Simulator unavailable"
        description="WebGL is disabled or unsupported in this environment. You can still select seasonal events, compare hemispheres, inspect India vs. Australia daylight readouts, and read Beginner/Deep explanations below."
      />
    );
  }

  const hoveredCountry = hoverPick ? findCountryAtLatLon(hoverPick.latDeg, hoverPick.lonDeg) : null;
  const highlightedCountry =
    focusedPlace?.kind === 'country' ? focusedPlace.country ?? null : hoveredCountry;

  const hoverLabel = hoveredCountry
    ? hoveredCountry.name === 'United States of America'
      ? 'United States'
      : hoveredCountry.name
    : hoverPick
      ? identifyGeoRegion(hoverPick.latDeg, hoverPick.lonDeg).name
      : null;

  const handleGeoClick = (pick: GlobeGeoPick) => {
    setEarthSelected(true);
    const country = findCountryAtLatLon(pick.latDeg, pick.lonDeg);
    if (country) {
      setFocusedPlace({ kind: 'country', country });
    }
  };

  const handleSelectContinent = (continent: ContinentRecord) => {
    setFocusedPlace({ kind: 'continent', continent });
    requestFlyTo(continent.lat, continent.lon);
  };

  const handleSelectCountry = (country: CountryRecord) => {
    setFocusedPlace({ kind: 'country', country });
    requestFlyTo(country.lat, country.lon);
  };

  return (
    <ErrorBoundary>
      <div
        className="absolute inset-0 w-full h-full bg-[#050914] touch-none"
        aria-label="Interactive 3D Seasons Simulator with Google Earth-style continents, country borders, and search"
      >
        <Canvas
          className="block w-full h-full"
          style={{ width: '100%', height: '100%' }}
          camera={{ position: [0, 12.2, 23.2], fov: 42, near: 0.1, far: 220 }}
          dpr={quality.dpr}
          gl={{ antialias: quality.antialias, powerPreference: 'high-performance' }}
          frameloop={pageVisible ? 'always' : 'demand'}
        >
          <Suspense fallback={null}>
            <SeasonsScene
              quality={quality}
              animate={!reducedMotion && pageVisible}
              countries={countries}
              highlightedCountry={highlightedCountry}
              onGeoHover={isExperienceActive ? undefined : setHoverPick}
              onGeoClick={isExperienceActive ? undefined : handleGeoClick}
              onSelectContinent={handleSelectContinent}
              onSelectCountry={handleSelectCountry}
            />
          </Suspense>
        </Canvas>

        {/* Compact Google Earth-style search bar */}
        {!isExperienceActive && (
          <div className="pointer-events-auto absolute top-[68px] left-3 z-20 w-[235px] sm:w-[270px]">
            <GlobeSearchBar
              countries={countries}
              onSelectContinent={handleSelectContinent}
              onSelectCountry={handleSelectCountry}
            />
          </div>
        )}

        {/* Lightweight hover pill (only when no Knowledge Card is pinned) */}
        {!isExperienceActive && !focusedPlace && hoverPick && hoverLabel && (
          <div className="pointer-events-none absolute bottom-[96px] lg:bottom-4 left-3 z-20 rounded-lg border border-[#A3D9FF]/22 bg-[#050914]/88 backdrop-blur-md px-3 py-1.5 text-[11px] shadow-lg hidden sm:flex items-center gap-2">
            <span className="font-semibold text-[#F4F7FC]">{hoverLabel}</span>
            <span className="font-mono text-[10px] text-[#A3D9FF]">
              {Math.abs(hoverPick.latDeg).toFixed(1)}°{hoverPick.latDeg >= 0 ? 'N' : 'S'},{' '}
              {Math.abs(hoverPick.lonDeg).toFixed(1)}°{hoverPick.lonDeg >= 0 ? 'E' : 'W'}
            </span>
          </div>
        )}

        {/* Google Earth-style Knowledge Card for focused Country or Continent */}
        <PlaceKnowledgeCard
          place={focusedPlace}
          onClose={() => setFocusedPlace(null)}
          onFlyTo={(lat, lon) => requestFlyTo(lat, lon)}
        />
      </div>
    </ErrorBoundary>
  );
}
