/**
 * Verified astronomical constants for Earth's orbit and rotation.
 * Sources: NASA Earth Fact Sheet, NOAA Global Monitoring Laboratory, IERS Conventions.
 */
export const ASTRONOMY = {
  /** Earth's mean axial tilt (obliquity to ecliptic) in degrees. */
  AXIAL_TILT_DEG: 23.4393,
  /** Earth's axial tilt in radians. */
  AXIAL_TILT_RAD: (23.4393 * Math.PI) / 180,
  /** Earth's current orbital eccentricity (slightly elliptical). */
  ORBITAL_ECCENTRICITY: 0.0167086,
  /** Tropical year length (equinox-to-equinox season cycle) in solar days. */
  TROPICAL_YEAR_DAYS: 365.2422,
  /** Sidereal rotation period in seconds (23h 56m 04s). */
  SIDEREAL_DAY_SECONDS: 86164.0905,
  /** Semi-major axis (1 AU) in million kilometers. */
  SEMI_MAJOR_AXIS_MKM: 149.59787,
  /** Mean orbital velocity in km/s. */
  MEAN_ORBITAL_SPEED_KMS: 29.78,
  /** Approximate day of year for perihelion (closest to Sun, ~Jan 3). */
  PERIHELION_DAY: 3,
  /** Approximate day of year for aphelion (farthest from Sun, ~Jul 4). */
  APHELION_DAY: 185,
  /** Approximate day of year for December Solstice (~Dec 21). */
  DEC_SOLSTICE_DAY: 355.5,
  /** Approximate day of year for March Equinox (~Mar 20). */
  MAR_EQUINOX_DAY: 79.25,
  /** Approximate day of year for June Solstice (~Jun 21). */
  JUN_SOLSTICE_DAY: 172.0,
  /** Approximate day of year for September Equinox (~Sep 22). */
  SEP_EQUINOX_DAY: 265.25,
  /** True physical diameters for scale comparison callout. */
  EARTH_DIAMETER_KM: 12742,
  SUN_DIAMETER_KM: 1392700,
  /** Latitude circles defined by Earth's obliquity. */
  TROPIC_LAT_DEG: 23.4393,
  POLAR_CIRCLE_LAT_DEG: 90 - 23.4393,
} as const;

/**
 * Compressed educational 3D scene dimensions.
 * Real Sun:Earth diameter is ~109:1 and distance is ~23,480 Earth radii.
 * These visual constants keep both bodies and the axial tilt clearly legible.
 */
export const SCENE_SCALE = {
  /** Visual semi-major axis of Earth's orbit in scene units. */
  ORBIT_SEMI_MAJOR_AXIS: 10.5,
  /** Visual eccentricity (slightly exaggerated 3× only on ellipse? No — we keep true e=0.0167 so it never misleads!). */
  VISUAL_ECCENTRICITY: 0.0167086,
  /** Visual Sun radius in scene units. */
  SUN_RADIUS: 1.8,
  /** Visual Earth radius in scene units. */
  EARTH_RADIUS: 1.15,
  /** Axis rod half-length beyond Earth center. */
  AXIS_HALF_LENGTH: 2.05,
} as const;
