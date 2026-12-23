import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { BackSide, DoubleSide, Vector3 } from 'three';
import { useSeasonsStore } from '../store/useSeasonsStore';
import { computeOrbitalState, evaluateLocationSolarStatus } from '../utils/astronomy';
import { ASTRONOMY, SCENE_SCALE } from '../data/constants';
import { LOCATION_MAP } from '../data/locations';
import { GUIDED_TOUR_STEPS } from '../data/guidedTour';
import { EarthGlobe, type GlobeGeoPick } from '@/scenes/earth/EarthGlobe';
import { CountryHighlight } from '@/scenes/earth/CountryHighlight';
import { GlobeLabels } from '@/scenes/earth/GlobeLabels';
import { AxisGuide } from '@/scenes/earth/AxisGuide';
import { LatitudeGuides } from '@/scenes/earth/LatitudeGuides';
import { LocationMarker } from '@/scenes/earth/LocationMarker';
import { SunMesh } from '@/scenes/sun/SunMesh';
import { OrbitPath } from '@/scenes/orbital-system/OrbitPath';
import { OrbitalPlaneDisc, EquatorialPlaneRing } from '@/scenes/orbital-system/OrbitalPlaneDisc';
import { SunlightRays } from '@/scenes/orbital-system/SunlightRays';
import { Starfield } from '@/scenes/orbital-system/Starfield';
import { SEASONS_DOCUMENTARY_SCENES } from '@/features/experiences/data/seasonsDocumentary';
import { getWorldNormalForLocation } from '../utils/astronomy';
import type { ContinentRecord, CountryRecord } from '../utils/worldCountries';
import type { QualityPreset } from '@/hooks/useQualityPreset';

export interface SeasonsSceneProps {
  quality: QualityPreset;
  animate: boolean;
  countries: CountryRecord[];
  highlightedCountry: CountryRecord | null;
  onGeoHover?: (pick: GlobeGeoPick | null) => void;
  onGeoClick?: (pick: GlobeGeoPick) => void;
  onSelectContinent?: (continent: ContinentRecord) => void;
  onSelectCountry?: (country: CountryRecord) => void;
}

export function SeasonsScene({
  quality,
  animate,
  countries,
  highlightedCountry,
  onGeoHover,
  onGeoClick,
  onSelectContinent,
  onSelectCountry,
}: SeasonsSceneProps) {
  const dayOfYear = useSeasonsStore((s) => s.dayOfYear);
  const isPlaying = useSeasonsStore((s) => s.isPlaying);
  const speedDaysPerSecond = useSeasonsStore((s) => s.speedDaysPerSecond);
  const isEarthSpinning = useSeasonsStore((s) => s.isEarthSpinning);
  const earthRotationSpeed = useSeasonsStore((s) => s.earthRotationSpeed);
  const earthRotationY = useSeasonsStore((s) => s.earthRotationY);
  const isEarthSelected = useSeasonsStore((s) => s.isEarthSelected);
  const learningMode = useSeasonsStore((s) => s.learningMode);
  const selectedLocationId = useSeasonsStore((s) => s.selectedLocationId);
  const toggles = useSeasonsStore((s) => s.toggles);
  const cameraPreset = useSeasonsStore((s) => s.cameraPreset);
  const cameraRequestNonce = useSeasonsStore((s) => s.cameraRequestNonce);
  const flyToRequest = useSeasonsStore((s) => s.flyToRequest);
  const zoomRequest = useSeasonsStore((s) => s.zoomRequest);
  const isTourActive = useSeasonsStore((s) => s.isTourActive);
  const tourStepIndex = useSeasonsStore((s) => s.tourStepIndex);
  const isExperienceActive = useSeasonsStore((s) => s.isExperienceActive);
  const experienceSceneIndex = useSeasonsStore((s) => s.experienceSceneIndex);
  const advanceDay = useSeasonsStore((s) => s.advanceDay);
  const setEarthRotationY = useSeasonsStore((s) => s.setEarthRotationY);
  const setEarthSelected = useSeasonsStore((s) => s.setEarthSelected);
  const selectSeasonalEvent = useSeasonsStore((s) => s.selectSeasonalEvent);

  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();

  // Camera smooth transition targets
  const targetCamPos = useRef<Vector3 | null>(null);
  const targetLookAt = useRef<Vector3 | null>(null);
  const isTransitioning = useRef(false);

  const orbital = useMemo(() => computeOrbitalState(dayOfYear), [dayOfYear]);
  const selectedLocation = LOCATION_MAP[selectedLocationId];
  const locStatus = useMemo(
    () => evaluateLocationSolarStatus(selectedLocation.latDeg, selectedLocation.lonDeg, earthRotationY, orbital),
    [selectedLocation, earthRotationY, orbital]
  );

  const activeHighlight = isTourActive ? GUIDED_TOUR_STEPS[tourStepIndex]?.highlightTarget : null;
  const activeDocLine = isExperienceActive
    ? SEASONS_DOCUMENTARY_SCENES[experienceSceneIndex]?.highlightLine ?? null
    : null;
  const highlightLine =
    activeDocLine ??
    (activeHighlight === 'north'
      ? 'cancer'
      : activeHighlight === 'south'
        ? 'capricorn'
        : null);

  // Respond to explicit camera preset buttons or guided tour steps
  useEffect(() => {
    const ePos = new Vector3(...orbital.earthPosition);
    const toSun = new Vector3(...orbital.toSunDirection);

    let nextPos = new Vector3(0, 11.5, 22.5);
    let nextTarget = new Vector3(0, 0, 0);

    switch (cameraPreset) {
      case 'overview': {
        const aspect = size.width / Math.max(1, size.height);
        const scale = aspect < 1.45 ? Math.min(2.25, 1.45 / Math.max(0.5, aspect)) : 1.0;
        nextPos = new Vector3(0, 13.8 * scale, 26.5 * scale);
        nextTarget = new Vector3(0, 0, 0);
        break;
      }
      case 'earth-closeup': {
        // Position camera slightly sun-side and elevated to showcase tilt + day/night terminator
        const side = new Vector3(-toSun.z, 0, toSun.x).normalize();
        nextPos = ePos
          .clone()
          .addScaledVector(toSun, 2.2)
          .addScaledVector(side, 4.1)
          .add(new Vector3(0, 1.5, 0));
        nextTarget = ePos.clone();
        break;
      }
      case 'north-pole':
        nextPos = new Vector3(0, 26.5, 0.01);
        nextTarget = new Vector3(0, 0, 0);
        break;
      case 'sun-perspective':
        // Look from near the Sun straight toward Earth
        nextPos = ePos.clone().addScaledVector(toSun, 6.2).add(new Vector3(0, 1.0, 0));
        nextTarget = ePos.clone();
        break;
      case 'side-profile': {
        const aspect = size.width / Math.max(1, size.height);
        const scale = aspect < 1.45 ? Math.min(2.0, 1.45 / Math.max(0.55, aspect)) : 1.0;
        nextPos = new Vector3(ePos.x * 0.45, 2.4 * scale, 23.5 * scale);
        nextTarget = new Vector3(ePos.x * 0.35, 0, 0);
        break;
      }
    }

    targetCamPos.current = nextPos;
    targetLookAt.current = nextTarget;
    isTransitioning.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraPreset, cameraRequestNonce]);

  // Respond to Google Earth-style Fly-To requests (flies camera smoothly over any country/continent!)
  useEffect(() => {
    if (!flyToRequest) return;
    const ePos = new Vector3(...orbital.earthPosition);
    const { normal } = getWorldNormalForLocation(
      flyToRequest.lat,
      flyToRequest.lon,
      localSpinRef.current
    );
    const dir = new Vector3(...normal).normalize();
    targetCamPos.current = ePos.clone().addScaledVector(dir, SCENE_SCALE.EARTH_RADIUS * 3.15);
    targetLookAt.current = ePos.clone();
    isTransitioning.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flyToRequest]);

  // Respond to explicit zoom in / zoom out buttons
  useEffect(() => {
    if (zoomRequest.nonce === 0 || !controlsRef.current) return;
    const target = controlsRef.current.target.clone();
    const offset = camera.position.clone().sub(target);
    const factor = zoomRequest.dir === 'in' ? 0.78 : 1.28;
    const nextLen = Math.max(2.6, Math.min(44, offset.length() * factor));
    offset.setLength(nextLen);
    targetCamPos.current = target.clone().add(offset);
    targetLookAt.current = target;
    isTransitioning.current = true;
  }, [zoomRequest, camera]);

  // Accumulator for throttled store updates of Earth's rotation (prevents 60Hz React churn)
  const spinAccumRef = useRef(0);
  const localSpinRef = useRef(earthRotationY);
  useEffect(() => {
    localSpinRef.current = earthRotationY;
  }, [earthRotationY]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.08);

    // 1. Orbital revolution progression
    if (animate && isPlaying) {
      advanceDay(delta * speedDaysPerSecond);
    }

    // 2. Earth sidereal rotation (distinct visual cue from revolution, scaled by user speed multiplier)
    if (animate && isEarthSpinning && earthRotationSpeed > 0) {
      const baseRate = isPlaying ? 0.65 : 0.38;
      const spinRate = baseRate * earthRotationSpeed;
      localSpinRef.current = (localSpinRef.current + delta * spinRate) % (Math.PI * 2);
      spinAccumRef.current += delta;
      if (spinAccumRef.current >= 0.08) {
        setEarthRotationY(localSpinRef.current);
        spinAccumRef.current = 0;
      }
    }

    // 3. Smooth camera transitions (canceled immediately if user grabs OrbitControls)
    if (isTransitioning.current && targetCamPos.current && targetLookAt.current && controlsRef.current) {
      const alpha = 1 - Math.exp(-5.2 * delta);
      camera.position.lerp(targetCamPos.current, alpha);
      controlsRef.current.target.lerp(targetLookAt.current, alpha);
      controlsRef.current.update();

      if (
        camera.position.distanceTo(targetCamPos.current) < 0.06 &&
        controlsRef.current.target.distanceTo(targetLookAt.current) < 0.06
      ) {
        isTransitioning.current = false;
      }
    }
  });

  // Cancel preset lerp when user manually orbits/zooms
  const handleControlStart = () => {
    isTransitioning.current = false;
  };

  return (
    <>
      <color attach="background" args={['#050914']} />
      {/* Clicking empty space (not dragging) deselects Earth */}
      <mesh
        scale={120}
        onClick={(e) => {
          if (e.delta > 5) return;
          if (isEarthSelected) setEarthSelected(false);
        }}
      >
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial side={BackSide} transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Subtle ambient light solely for axis rods & markers (Earth uses custom GLSL shader) */}
      <ambientLight intensity={0.45} />
      <directionalLight position={[0, 8, 6]} intensity={0.7} />

      <Starfield count={quality.starCount} radius={78} />

      {/* Central Sun */}
      <SunMesh
        radius={SCENE_SCALE.SUN_RADIUS}
        segments={quality.sunSegments}
        animate={animate}
        showLabel={toggles.showLabels}
      />

      {/* Keplerian Elliptical Orbit Path & Seasonal Markers */}
      <OrbitalPlaneDisc visible={toggles.showOrbitalPlane} />

      {toggles.showOrbit && (
        <OrbitPath
          showLabels={toggles.showLabels && cameraPreset !== 'earth-closeup'}
          activeEventId={orbital.nearestEventId}
          learningMode={learningMode}
          onSelectEvent={selectSeasonalEvent}
          highlighted={activeHighlight === 'orbit'}
        />
      )}

      {/* Parallel Directional Sunlight Rays */}
      {toggles.showSunlightRays && (
        <SunlightRays
          earthPosition={orbital.earthPosition}
          toSunDirection={orbital.toSunDirection}
          highlighted={activeHighlight === 'rays'}
        />
      )}

      {/* Earth System positioned at orbital coordinates */}
      <group position={orbital.earthPosition}>
        {/* Subtle selection reticle when Earth is selected */}
        {isEarthSelected && !isExperienceActive && (
          <group rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <ringGeometry
                args={[SCENE_SCALE.EARTH_RADIUS * 1.28, SCENE_SCALE.EARTH_RADIUS * 1.325, 72]}
              />
              <meshBasicMaterial
                color="#55B9F5"
                transparent
                opacity={0.78}
                side={DoubleSide}
                depthWrite={false}
              />
            </mesh>
          </group>
        )}

        {/*
          Fixed inertial axial tilt: rotating -23.4393° around world Z tilts local +Y
          toward world +X regardless of where Earth is on the orbit!
        */}
        <group rotation={[0, 0, -ASTRONOMY.AXIAL_TILT_RAD]}>
          {/* Sidereal rotation around tilted polar axis */}
          <group rotation={[0, earthRotationY, 0]}>
            <EarthGlobe
              radius={SCENE_SCALE.EARTH_RADIUS}
              segments={quality.earthSegments}
              textureTier={quality.textureTier}
              sunDirection={orbital.toSunDirection}
              rotationY={0}
              showClouds={toggles.showClouds && quality.enableClouds}
              showCityLights={toggles.showCityLights}
              showAtmosphere={toggles.showAtmosphere}
              showBorders={toggles.showBorders}
              cloudDriftActive={animate}
              atmosphereIntensity={0.92}
              ambientBoost={0.07}
              onGeoHover={onGeoHover}
              onGeoClick={onGeoClick}
            />

            {/* Glowing Google Earth-style outline hugging the exact selected country polygon */}
            {highlightedCountry && !isExperienceActive && (
              <CountryHighlight
                country={highlightedCountry}
                radius={SCENE_SCALE.EARTH_RADIUS}
                color="#7FD2FF"
              />
            )}

            {/* Smart front-hemisphere Continent & Country labels */}
            <GlobeLabels
              radius={SCENE_SCALE.EARTH_RADIUS}
              countries={countries}
              visible={toggles.showPlaceLabels && !isExperienceActive}
              onSelectContinent={onSelectContinent}
              onSelectCountry={onSelectCountry}
            />

            {/* Exact geographic marker for selected location */}
            <LocationMarker
              location={selectedLocation}
              radius={SCENE_SCALE.EARTH_RADIUS}
              showLabel={toggles.showLabels && !isExperienceActive}
              localStatus={locStatus.localStatus}
            />
          </group>

          {/* Optional tilted equatorial plane contrasted against orbital plane */}
          {toggles.showEquatorialPlane && (
            <EquatorialPlaneRing radius={SCENE_SCALE.EARTH_RADIUS * 1.52} />
          )}

          {/* Individual latitude circle guides */}
          <LatitudeGuides
            radius={SCENE_SCALE.EARTH_RADIUS * 1.024}
            showEquator={toggles.showEquator}
            showTropicCancer={toggles.showTropicCancer}
            showTropicCapricorn={toggles.showTropicCapricorn}
            showArcticCircle={toggles.showArcticCircle}
            showAntarcticCircle={toggles.showAntarcticCircle}
            showLabels={toggles.showLabels}
            highlightLine={highlightLine}
          />

          {/* Rotational Polar Axis */}
          {toggles.showAxis && (
            <AxisGuide
              halfLength={SCENE_SCALE.AXIS_HALF_LENGTH}
              showLabels={toggles.showLabels}
              highlighted={
                activeHighlight === 'axis' ||
                activeHighlight === 'north' ||
                activeHighlight === 'south'
              }
            />
          )}
        </group>
      </group>

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.06}
        enablePan={true}
        minDistance={2.6}
        maxDistance={85}
        onStart={handleControlStart}
      />
    </>
  );
}
