export type LearningMode = 'beginner' | 'deep';

export type Hemisphere = 'northern' | 'southern';

export type SeasonName = 'Spring' | 'Summer' | 'Autumn' | 'Winter';

export type SeasonalEventId =
  | 'march-equinox'
  | 'june-solstice'
  | 'september-equinox'
  | 'december-solstice';

export type LocationId = 'india' | 'australia' | 'uk' | 'usa';

export type CameraPresetId =
  | 'overview'
  | 'earth-closeup'
  | 'north-pole'
  | 'sun-perspective'
  | 'side-profile';

export interface SeasonalEventData {
  id: SeasonalEventId;
  name: string;
  shortName: string;
  approxDate: string;
  dayOfYear: number;
  orbitalAngleRad: number;
  northernSeason: SeasonName;
  southernSeason: SeasonName;
  subsolarLatitudeDeg: number;
  subsolarLabel: string;
  sunlightDistribution: string;
  daylightBeginner: string;
  daylightDeep: string;
  summaryBeginner: string;
  summaryDeep: string;
}

export interface StudyLocation {
  id: LocationId;
  name: string;
  country: string;
  cityReference: string;
  latDeg: number;
  lonDeg: number;
  hemisphere: Hemisphere;
  color: string;
  noteBeginner: string;
  noteDeep: string;
}

export interface GuidedTourStep {
  id: string;
  stepNumber: number;
  title: string;
  bodyBeginner: string;
  bodyDeep: string;
  highlightTarget: 'axis' | 'orbit' | 'north' | 'south' | 'rays' | 'hemispheres';
  dayOfYear?: number;
  cameraPreset: CameraPresetId;
  hemisphere?: Hemisphere;
  ensureToggles?: Partial<VisualizationToggles>;
  actionHint: string;
}

export interface VisualizationToggles {
  showAxis: boolean;
  showOrbit: boolean;
  showOrbitalPlane: boolean;
  showEquatorialPlane: boolean;
  showSunlightRays: boolean;
  showEquator: boolean;
  showTropicCancer: boolean;
  showTropicCapricorn: boolean;
  showArcticCircle: boolean;
  showAntarcticCircle: boolean;
  showLabels: boolean;
  showBorders: boolean;
  showPlaceLabels: boolean;
  showClouds: boolean;
  showCityLights: boolean;
  showAtmosphere: boolean;
}

export interface OrbitalState {
  dayOfYear: number;
  /** Eccentric-adjusted true anomaly angle around the Sun (radians, CCW from +Y). */
  orbitalAngleRad: number;
  /** Visual 3D position on the ecliptic XZ plane (educational scale). */
  earthPosition: [number, number, number];
  /** Normalized direction vector from Earth toward Sun. */
  toSunDirection: [number, number, number];
  /** True astronomical Sun-Earth distance in AU. */
  distanceAU: number;
  /** True astronomical Sun-Earth distance in million km. */
  distanceMillionKm: number;
  /** Exact geometric solar declination in degrees [-23.4393, +23.4393]. */
  solarDeclinationDeg: number;
  /** Nearest seasonal astronomical event id. */
  nearestEventId: SeasonalEventId;
  /** Northern hemisphere astronomical season. */
  northernSeason: SeasonName;
  /** Southern hemisphere astronomical season. */
  southernSeason: SeasonName;
  /** Approximate Earth orbital speed in km/s (vis-viva equation). */
  orbitalSpeedKmS: number;
}

export interface LocationSolarStatus {
  localStatus: 'Day' | 'Dawn' | 'Dusk' | 'Night';
  solarAltitudeDeg: number;
  daylightHours: number;
  noonAltitudeDeg: number;
  season: SeasonName;
}
