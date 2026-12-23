export interface LearnArticle {
  id: string;
  tag: string;
  title: string;
  readTime: string;
  beginnerSummary: string;
  deepSummary: string;
  takeaways: string[];
  ctaLabel?: string;
  ctaRoute?: string;
}

export const LEARN_ARTICLES: LearnArticle[] = [
  {
    id: 'axial-tilt-foundations',
    tag: 'Orbital Geometry',
    title: "Why Earth's 23.44° Tilt Rules the Seasons",
    readTime: '4 min read',
    beginnerSummary:
      'Imagine holding a tilted globe and walking around a lamp. Sometimes the top half leans toward the lamp and sometimes the bottom half does. That steady lean — not distance — creates summer and winter.',
    deepSummary:
      'Obliquity modulates the cosine of the solar zenith angle (cos θz) and the day-length hour angle (cos H0 = −tan φ tan δ). Between solstices, midday solar elevation shifts by 46.88° at mid-latitudes, changing integrated daily insolation far more strongly than the ±3.3% orbital distance swing.',
    takeaways: [
      'Earth’s axis points toward the same region of space year-round (near Polaris).',
      'Perihelion (~Jan 3, 147.1M km) occurs during Northern Hemisphere winter.',
      'Equinoxes mark the two points when subsolar latitude crosses the equator (0°).',
    ],
    ctaLabel: 'Open Seasons Simulator',
    ctaRoute: '/explore/seasons',
  },
  {
    id: 'rotation-vs-revolution',
    tag: 'Core Concepts',
    title: 'Rotation vs. Revolution vs. Axial Tilt',
    readTime: '3 min read',
    beginnerSummary:
      'People often mix these three ideas up: rotation makes a single day, revolution makes a full year, and axial tilt makes the year divide into seasons.',
    deepSummary:
      'Sidereal rotation (23h 56m 04s) combines with Earth’s prograde orbital progression (~0.986°/day) to produce the 24-hour mean solar day. Without axial tilt, Earth would still have day/night and years — but virtually no astronomical seasons.',
    takeaways: [
      'Rotation = spin on Earth’s axis (~24 hours).',
      'Revolution = orbit around the Sun (~365.2422 days).',
      'Axial tilt = 23.44° lean relative to the orbital plane normal.',
    ],
    ctaLabel: 'Compare in 3D',
    ctaRoute: '/explore/seasons',
  },
  {
    id: 'scale-in-astronomy',
    tag: 'Scientific Literacy',
    title: 'Why Space Simulations Exaggerate Scale',
    readTime: '2 min read',
    beginnerSummary:
      'In real life, the Sun is over 100 times wider than Earth and sits super far away. If we drew Earth to true size on a phone screen, it would be smaller than a single speck of dust!',
    deepSummary:
      'At true proportion (1 AU ≈ 11,726 Earth diameters), Earth subtends only 0.0049° from the Sun. EarthLab compresses size and distance ratios for visual legibility while preserving exact angular geometry — obliquity (23.44°), eccentricity (0.0167), and solar declination.',
    takeaways: [
      'Real Sun diameter: 1,392,700 km (~109× Earth’s 12,742 km).',
      'Real 1 AU distance: 149.6 million km (~23,480 Earth radii).',
      'Angles (tilt, declination, daylight) in EarthLab are unexaggerated.',
    ],
  },
  {
    id: 'equinox-daylight-nuance',
    tag: 'Observational Astronomy',
    title: 'Are Equinox Days Literally 12h 00m Long?',
    readTime: '3 min read',
    beginnerSummary:
      'Almost! On an equinox, day and night are very close to equal — usually about 12 hours and 6–8 minutes of daylight because of how Earth’s air bends sunlight.',
    deepSummary:
      'Two physical effects extend visible daylight beyond the geometric 12-hour equinox mark: (1) sunrise/sunset is defined by the upper limb of the Sun (radius ~16 arcminutes), not its center, and (2) atmospheric refraction lifts the apparent solar image by ~34 arcminutes at the horizon.',
    takeaways: [
      'Geometric terminator bisects every latitude line into equal 12-hour arcs.',
      'Atmospheric refraction + solar disc radius add ~6–10 minutes of daylight.',
      'Equal-length day & night ("equilux") occurs 2–4 days before March and after September equinox.',
    ],
  },
];
