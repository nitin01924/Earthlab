import type { StudyLocation } from '../types';

export const STUDY_LOCATIONS: StudyLocation[] = [
  {
    id: 'india',
    name: 'India',
    country: 'India',
    cityReference: 'Central India (Nagpur region)',
    latDeg: 21.15,
    lonDeg: 79.09,
    hemisphere: 'northern',
    color: '#55B9F5',
    noteBeginner:
      'Located just south of the Tropic of Cancer in the Northern Hemisphere. In June, the Sun shines almost straight overhead at noon.',
    noteDeep:
      'At 21.15°N, solar noon altitude exceeds 87° near the June Solstice, driving intense pre-monsoon heating across the subcontinent that helps trigger the Southwest Monsoon circulation.',
  },
  {
    id: 'australia',
    name: 'Australia',
    country: 'Australia',
    cityReference: 'Central Australia (Alice Springs region)',
    latDeg: -23.7,
    lonDeg: 133.88,
    hemisphere: 'southern',
    color: '#F5B955',
    noteBeginner:
      'Sitting right near the Tropic of Capricorn in the Southern Hemisphere, Australia experiences the exact opposite seasons from India.',
    noteDeep:
      'At 23.70°S, the Sun stands virtually overhead at local noon on the December Solstice (opposite India’s June peak), creating summer in December–February and winter in June–August.',
  },
  {
    id: 'uk',
    name: 'United Kingdom',
    country: 'United Kingdom',
    cityReference: 'London region',
    latDeg: 51.51,
    lonDeg: -0.13,
    hemisphere: 'northern',
    color: '#8CD7A5',
    noteBeginner:
      'Farther north from the equator, so daylight changes dramatically — very long summer evenings and short winter afternoons.',
    noteDeep:
      'At 51.51°N, geometric daylight swings from ~16h 18m in June (astronomical noon altitude 61.9°) to ~7h 42m in December (noon altitude just 15.1°).',
  },
  {
    id: 'usa',
    name: 'United States',
    country: 'United States',
    cityReference: 'Central US (Kansas region)',
    latDeg: 38.5,
    lonDeg: -98.0,
    hemisphere: 'northern',
    color: '#B59BFF',
    noteBeginner:
      'Situated in the mid-latitudes of the Northern Hemisphere, experiencing four distinct seasons throughout the year.',
    noteDeep:
      'At 38.50°N, midday solar altitude shifts by 46.88° (twice Earth’s axial tilt) between December (28.1°) and June (74.9°), driving strong seasonal temperature contrast.',
  },
];

export const LOCATION_MAP = Object.fromEntries(
  STUDY_LOCATIONS.map((loc) => [loc.id, loc])
) as Record<StudyLocation['id'], StudyLocation>;
