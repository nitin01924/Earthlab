export interface ScientificReference {
  id: string;
  title: string;
  organization: string;
  url: string;
  description: string;
  category: 'astronomy' | 'data' | 'climate';
}

export const SCIENTIFIC_REFERENCES: ScientificReference[] = [
  {
    id: 'nasa-earth-fact',
    title: 'Earth Fact Sheet',
    organization: 'NASA Goddard Space Flight Center',
    url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html',
    description:
      'Authoritative physical and orbital parameters including axial obliquity (23.44°), eccentricity (0.0167), sidereal rotation period, and semi-major axis.',
    category: 'astronomy',
  },
  {
    id: 'nasa-seasons',
    title: 'What Causes the Seasons?',
    organization: 'NASA Space Place',
    url: 'https://spaceplace.nasa.gov/seasons/en/',
    description:
      'Accessible scientific explanation of why Earth’s tilted rotational axis — rather than varying orbital distance — produces annual seasonal cycles.',
    category: 'astronomy',
  },
  {
    id: 'noaa-solar-calc',
    title: 'Solar Calculation Details',
    organization: 'NOAA Global Monitoring Laboratory',
    url: 'https://gml.noaa.gov/grad/solcalc/solareqns.PDF',
    description:
      'Reference equations for solar declination, hour angle, sunrise/sunset geometry, and atmospheric refraction adjustments.',
    category: 'astronomy',
  },
  {
    id: 'nasa-blue-marble',
    title: 'Blue Marble & Black Marble Global Composites',
    organization: 'NASA Earth Observatory / Visible Earth (Public Domain)',
    url: 'https://visibleearth.nasa.gov/',
    description:
      'True-color 4K/2K satellite surface albedo (earth-day-hq/std.jpg), nighttime city-lights composite (earth-night-hq.jpg), normal/topology relief, ocean mask, and cloud layer bundled locally in EarthLab.',
    category: 'data',
  },
  {
    id: 'natural-earth',
    title: 'Natural Earth Vector Dataset (world-atlas 50m)',
    organization: 'Natural Earth (Public Domain)',
    url: 'https://www.naturalearthdata.com/',
    description:
      'Fallback procedural Earth surface generation pipeline maintained in scripts/generate-textures.mjs.',
    category: 'data',
  },
  {
    id: 'iers',
    title: 'Equinoxes, Solstices & Astronomical Constants',
    organization: 'U.S. Naval Observatory / Astronomical Applications Dept.',
    url: 'https://aa.usno.navy.mil/data/Earth_Seasons',
    description:
      'Reference dates and UTC timings for Earth’s equinoxes, solstices, perihelion, and aphelion across calendar years.',
    category: 'astronomy',
  },
];
