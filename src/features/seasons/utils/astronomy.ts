import { ASTRONOMY, SCENE_SCALE } from '../data/constants';
import { clamp, wrapAngle } from '@/lib/utils';
import type {
  Hemisphere,
  LocationSolarStatus,
  OrbitalState,
  SeasonalEventId,
  SeasonName,
} from '../types';

/**
 * Earth's fixed rotational axis unit vector in inertial 3D space (Y-up ecliptic frame).
 * Tilted 23.4393° toward +X so that:
 * - At June Solstice (Earth near -X), the North Pole tilts directly toward the Sun (+X).
 * - At December Solstice (Earth near +X), the North Pole tilts directly away from the Sun (-X).
 * - At Equinoxes (Earth near ±Z), the axis is perpendicular to the Sun-Earth line.
 */
export const EARTH_AXIS_UNIT: readonly [number, number, number] = [
  Math.sin(ASTRONOMY.AXIAL_TILT_RAD),
  Math.cos(ASTRONOMY.AXIAL_TILT_RAD),
  0,
];

/**
 * Solves Kepler's equation M = E - e * sin(E) via Newton-Raphson iteration.
 */
export function solveKeplerEquation(meanAnomalyRad: number, eccentricity: number): number {
  const M = wrapAngle(meanAnomalyRad);
  let E = M + eccentricity * Math.sin(M);
  for (let i = 0; i < 6; i++) {
    const f = E - eccentricity * Math.sin(E) - M;
    const fp = 1 - eccentricity * Math.cos(E);
    E -= f / fp;
  }
  return E;
}

/**
 * Converts eccentric anomaly E to true anomaly ν.
 */
export function eccentricToTrueAnomaly(E: number, eccentricity: number): number {
  const sqrtTerm = Math.sqrt(1 - eccentricity * eccentricity);
  return wrapAngle(Math.atan2(sqrtTerm * Math.sin(E), Math.cos(E) - eccentricity));
}

function getTrueAnomalyForDay(dayOfYear: number): { E: number; trueAnomaly: number } {
  const daysSincePerihelion = dayOfYear - ASTRONOMY.PERIHELION_DAY;
  const meanAnomaly = (2 * Math.PI * daysSincePerihelion) / ASTRONOMY.TROPICAL_YEAR_DAYS;
  const E = solveKeplerEquation(meanAnomaly, ASTRONOMY.ORBITAL_ECCENTRICITY);
  return { E, trueAnomaly: eccentricToTrueAnomaly(E, ASTRONOMY.ORBITAL_ECCENTRICITY) };
}

// Calibrate offset so December Solstice lies exactly at orbital angle θ = 0 (+X).
const DEC_SOLSTICE_TRUE_ANOMALY = getTrueAnomalyForDay(ASTRONOMY.DEC_SOLSTICE_DAY).trueAnomaly;
const ORBITAL_ANGLE_OFFSET = wrapAngle(-DEC_SOLSTICE_TRUE_ANOMALY);

export function normalizeDayOfYear(day: number): number {
  const year = ASTRONOMY.TROPICAL_YEAR_DAYS;
  const wrapped = ((day % year) + year) % year;
  return wrapped === 0 ? year : wrapped;
}

export function getSeasonForDay(dayOfYear: number, hemisphere: Hemisphere): SeasonName {
  const d = normalizeDayOfYear(dayOfYear);
  let north: SeasonName;
  if (d >= ASTRONOMY.MAR_EQUINOX_DAY && d < ASTRONOMY.JUN_SOLSTICE_DAY) {
    north = 'Spring';
  } else if (d >= ASTRONOMY.JUN_SOLSTICE_DAY && d < ASTRONOMY.SEP_EQUINOX_DAY) {
    north = 'Summer';
  } else if (d >= ASTRONOMY.SEP_EQUINOX_DAY && d < ASTRONOMY.DEC_SOLSTICE_DAY) {
    north = 'Autumn';
  } else {
    north = 'Winter';
  }

  if (hemisphere === 'northern') return north;
  const opposite: Record<SeasonName, SeasonName> = {
    Spring: 'Autumn',
    Summer: 'Winter',
    Autumn: 'Spring',
    Winter: 'Summer',
  };
  return opposite[north];
}

function circularDayDistance(a: number, b: number): number {
  const year = ASTRONOMY.TROPICAL_YEAR_DAYS;
  const diff = Math.abs(a - b) % year;
  return Math.min(diff, year - diff);
}

export function getNearestSeasonalEvent(dayOfYear: number): SeasonalEventId {
  const events: Array<{ id: SeasonalEventId; day: number }> = [
    { id: 'march-equinox', day: ASTRONOMY.MAR_EQUINOX_DAY },
    { id: 'june-solstice', day: ASTRONOMY.JUN_SOLSTICE_DAY },
    { id: 'september-equinox', day: ASTRONOMY.SEP_EQUINOX_DAY },
    { id: 'december-solstice', day: ASTRONOMY.DEC_SOLSTICE_DAY },
  ];
  let nearest = events[0];
  let minDist = circularDayDistance(dayOfYear, nearest.day);
  for (let i = 1; i < events.length; i++) {
    const dist = circularDayDistance(dayOfYear, events[i].day);
    if (dist < minDist) {
      minDist = dist;
      nearest = events[i];
    }
  }
  return nearest.id;
}

/**
 * Computes complete astronomical and visual orbital state for a given day of year.
 */
export function computeOrbitalState(rawDayOfYear: number): OrbitalState {
  const dayOfYear = normalizeDayOfYear(rawDayOfYear);
  const e = ASTRONOMY.ORBITAL_ECCENTRICITY;
  const { E, trueAnomaly } = getTrueAnomalyForDay(dayOfYear);
  const orbitalAngleRad = wrapAngle(trueAnomaly + ORBITAL_ANGLE_OFFSET);

  // Exact Keplerian heliocentric distance in AU
  const distanceAU = 1 - e * Math.cos(E);
  const distanceMillionKm = distanceAU * ASTRONOMY.SEMI_MAJOR_AXIS_MKM;

  // Visual coordinates on XZ plane (CCW viewed from +Y ecliptic north)
  const rVis = SCENE_SCALE.ORBIT_SEMI_MAJOR_AXIS * distanceAU;
  const ex = rVis * Math.cos(orbitalAngleRad);
  const ez = -rVis * Math.sin(orbitalAngleRad);

  // Unit vector from Earth toward Sun (origin)
  const len = Math.hypot(ex, ez) || 1;
  const sx = -ex / len;
  const sz = -ez / len;

  // Solar declination sin(δ) = dot(axisUnit, toSunUnit)
  const sinDecl = clamp(EARTH_AXIS_UNIT[0] * sx + EARTH_AXIS_UNIT[2] * sz, -1, 1);
  const solarDeclinationDeg = (Math.asin(sinDecl) * 180) / Math.PI;

  // Approximate orbital speed via vis-viva equation: v = v_mean * sqrt(2/r - 1)
  const orbitalSpeedKmS = ASTRONOMY.MEAN_ORBITAL_SPEED_KMS * Math.sqrt(2 / distanceAU - 1);

  return {
    dayOfYear,
    orbitalAngleRad,
    earthPosition: [ex, 0, ez],
    toSunDirection: [sx, 0, sz],
    distanceAU,
    distanceMillionKm,
    solarDeclinationDeg,
    nearestEventId: getNearestSeasonalEvent(dayOfYear),
    northernSeason: getSeasonForDay(dayOfYear, 'northern'),
    southernSeason: getSeasonForDay(dayOfYear, 'southern'),
    orbitalSpeedKmS,
  };
}

/**
 * Generates points along Earth's Keplerian orbit ellipse in scene coordinates.
 */
export function generateOrbitPoints(segments = 192): Array<[number, number, number]> {
  const e = ASTRONOMY.ORBITAL_ECCENTRICITY;
  const a = SCENE_SCALE.ORBIT_SEMI_MAJOR_AXIS;
  const points: Array<[number, number, number]> = [];
  for (let i = 0; i <= segments; i++) {
    const nu = (i / segments) * Math.PI * 2;
    const r = (a * (1 - e * e)) / (1 + e * Math.cos(nu));
    const angle = wrapAngle(nu + ORBITAL_ANGLE_OFFSET);
    points.push([r * Math.cos(angle), 0, -r * Math.sin(angle)]);
  }
  return points;
}

/**
 * Geometric daylight duration in hours at a given latitude and solar declination.
 * Note: omits atmospheric refraction (~34') and solar disc radius (~16'),
 * which typically add ~6–10 minutes of real daylight.
 */
export function computeDaylightHours(latDeg: number, solarDeclinationDeg: number): number {
  const latRad = (clamp(latDeg, -89.99, 89.99) * Math.PI) / 180;
  const declRad = (solarDeclinationDeg * Math.PI) / 180;
  const cosH0 = -Math.tan(latRad) * Math.tan(declRad);
  if (cosH0 <= -1) return 24;
  if (cosH0 >= 1) return 0;
  const h0Deg = (Math.acos(cosH0) * 180) / Math.PI;
  return (2 * h0Deg) / 15;
}

/**
 * Peak solar altitude above the horizon at local solar noon.
 */
export function computeNoonSolarAltitude(latDeg: number, solarDeclinationDeg: number): number {
  return clamp(90 - Math.abs(latDeg - solarDeclinationDeg), 0, 90);
}

/**
 * Converts geographic latitude/longitude (degrees) to a local unit vector
 * matching Three.js SphereGeometry UV mapping (default phiStart=0, phiLength=2*PI).
 */
export function latLonToSpherePosition(
  latDeg: number,
  lonDeg: number,
  radius: number
): [number, number, number] {
  const phi = ((lonDeg + 180) * Math.PI) / 180;
  const theta = ((90 - latDeg) * Math.PI) / 180;
  const x = -radius * Math.cos(phi) * Math.sin(theta);
  const y = radius * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return [x, y, z];
}

/**
 * Computes the world-space normal and east tangent vector for a point on Earth
 * given Earth's axial tilt around Z by -AXIAL_TILT_RAD (tilting +Y toward +X)
 * and sidereal rotation around its local Y axis by rotationYRad.
 */
export function getWorldNormalForLocation(
  latDeg: number,
  lonDeg: number,
  rotationYRad: number
): { normal: [number, number, number]; east: [number, number, number] } {
  const [lx, ly, lz] = latLonToSpherePosition(latDeg, lonDeg, 1);

  // Local east direction (derivative w.r.t. increasing longitude φ)
  const phi = ((lonDeg + 180) * Math.PI) / 180;
  const ex0 = Math.sin(phi);
  const ez0 = Math.cos(phi);

  // 1) Rotate around local Y by rotationYRad (Three.js right-handed Y rotation)
  const cy = Math.cos(rotationYRad);
  const sy = Math.sin(rotationYRad);
  const rx = lx * cy + lz * sy;
  const ry = ly;
  const rz = -lx * sy + lz * cy;

  const erx = ex0 * cy + ez0 * sy;
  const ery = 0;
  const erz = -ex0 * sy + ez0 * cy;

  // 2) Tilt around world Z by -AXIAL_TILT_RAD so local (0, 1, 0) maps to (+sin(ε), cos(ε), 0)
  const tz = -ASTRONOMY.AXIAL_TILT_RAD;
  const cz = Math.cos(tz);
  const sz = Math.sin(tz);

  const wx = rx * cz - ry * sz;
  const wy = rx * sz + ry * cz;
  const wz = rz;

  const ewx = erx * cz - ery * sz;
  const ewy = erx * sz + ery * cz;
  const ewz = erz;

  return { normal: [wx, wy, wz], east: [ewx, ewy, ewz] };
}

/**
 * Evaluates live solar illumination status for a geographic location on the 3D globe.
 */
export function evaluateLocationSolarStatus(
  latDeg: number,
  lonDeg: number,
  rotationYRad: number,
  orbitalState: OrbitalState
): LocationSolarStatus {
  const { normal, east } = getWorldNormalForLocation(latDeg, lonDeg, rotationYRad);
  const toSun = orbitalState.toSunDirection;

  const cosZ = clamp(
    normal[0] * toSun[0] + normal[1] * toSun[1] + normal[2] * toSun[2],
    -1,
    1
  );
  const solarAltitudeDeg = (Math.asin(cosZ) * 180) / Math.PI;
  const eastDotSun = east[0] * toSun[0] + east[1] * toSun[1] + east[2] * toSun[2];

  let localStatus: LocationSolarStatus['localStatus'];
  if (cosZ > 0.04) {
    localStatus = 'Day';
  } else if (cosZ >= -0.08) {
    localStatus = eastDotSun >= 0 ? 'Dawn' : 'Dusk';
  } else {
    localStatus = 'Night';
  }

  const hemisphere: Hemisphere = latDeg >= 0 ? 'northern' : 'southern';

  return {
    localStatus,
    solarAltitudeDeg,
    daylightHours: computeDaylightHours(latDeg, orbitalState.solarDeclinationDeg),
    noonAltitudeDeg: computeNoonSolarAltitude(latDeg, orbitalState.solarDeclinationDeg),
    season: getSeasonForDay(orbitalState.dayOfYear, hemisphere),
  };
}
