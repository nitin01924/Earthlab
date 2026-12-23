export interface ScientificConcept {
  id: string;
  question: string;
  beginner: string;
  deep: string;
  keyValue?: string;
}

export const CORE_EXPLANATIONS: ScientificConcept[] = [
  {
    id: 'summer',
    question: 'Why does summer happen?',
    beginner:
      'When a hemisphere tilts toward the Sun, sunlight arrives more directly and days last longer. That extra energy warms the surface over time.',
    deep:
      'During summer, the tilted hemisphere faces the Sun at a higher solar elevation angle (reducing beam spreading across the ground and shortening the atmospheric optical path) while also extending photoperiod. Daily insolation (W/m² integrated over 24 hours) peaks strongly.',
    keyValue: 'Higher angle + longer days',
  },
  {
    id: 'winter',
    question: 'Why does winter happen?',
    beginner:
      'When a hemisphere tilts away from the Sun, sunlight hits at a low slant and spreads over a wider area, while days are shorter.',
    deep:
      'Low solar elevation increases surface beam spreading proportional to 1/sin(α) and increases Rayleigh/aerosol attenuation through more atmosphere. Combined with shorter daylight hours, net radiative energy drops below summer levels.',
    keyValue: 'Lower angle + shorter days',
  },
  {
    id: 'opposite',
    question: 'Why are seasons opposite in India & Australia?',
    beginner:
      'Earth is a tilted sphere. When its northern half (India) leans toward the Sun, its southern half (Australia) naturally leans away — and six months later, they trade places.',
    deep:
      'Because Earth’s rotational axis maintains an approximately fixed direction in inertial space (pointing near Polaris), moving 180° around the Sun reverses the sign of the dot product between the axis vector and the Sun-Earth vector. Subsolar latitude flips from +23.44°N to −23.44°S.',
    keyValue: '21°N vs. 24°S',
  },
  {
    id: 'distance-myth',
    question: 'Does Earth get closer to the Sun in summer?',
    beginner:
      'No! Earth’s path is almost a circle. In fact, Earth is closest to the Sun in early January — right in the middle of Northern Hemisphere winter.',
    deep:
      'Earth’s orbital eccentricity is only 0.0167. Heliocentric distance varies from 147.1M km at perihelion (~Jan 3) to 152.1M km at aphelion (~Jul 4), causing only a ~6.9% change in solar flux — far too small and out of phase with northern seasons to explain them.',
    keyValue: 'e = 0.0167',
  },
];

export interface MotionComparisonItem {
  term: string;
  duration: string;
  beginner: string;
  deep: string;
  effect: string;
}

export const THREE_MOTIONS: MotionComparisonItem[] = [
  {
    term: 'Rotation',
    duration: '23h 56m 04s (sidereal)',
    beginner: 'Earth spinning like a top around its own axis from west to east.',
    deep:
      'Full 360° turn relative to distant stars takes one sidereal day (23h 56m 04s); relative to the Sun it takes 24h (mean solar day) because Earth also advances ~0.986° along its orbit each day.',
    effect: 'Produces day and night',
  },
  {
    term: 'Revolution',
    duration: '365.2422 days (tropical year)',
    beginner: 'Earth traveling in a giant nearly circular path once around the Sun.',
    deep:
      'Earth orbits prograde (counter-clockwise viewed from north ecliptic pole) at a mean velocity of 29.78 km/s along a low-eccentricity Keplerian ellipse (e = 0.0167).',
    effect: 'Cycles through the year & seasons',
  },
  {
    term: 'Axial Tilt',
    duration: '23.44° fixed orientation',
    beginner: 'The constant lean of Earth’s axis as it travels around the Sun.',
    deep:
      'Earth’s obliquity relative to the ecliptic normal is 23.4393°, remaining nearly fixed toward Polaris on human timescales (slowly precessing over ~25,772 years).',
    effect: 'Makes seasons happen',
  },
];
