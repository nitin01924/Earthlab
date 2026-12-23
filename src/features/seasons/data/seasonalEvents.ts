import { ASTRONOMY } from './constants';
import { computeOrbitalState } from '../utils/astronomy';
import type { SeasonalEventData } from '../types';

export const SEASONAL_EVENTS: SeasonalEventData[] = [
  {
    id: 'march-equinox',
    name: 'March Equinox',
    shortName: 'Mar Equinox',
    approxDate: '~Mar 20',
    dayOfYear: ASTRONOMY.MAR_EQUINOX_DAY,
    orbitalAngleRad: computeOrbitalState(ASTRONOMY.MAR_EQUINOX_DAY).orbitalAngleRad,
    northernSeason: 'Spring',
    southernSeason: 'Autumn',
    subsolarLatitudeDeg: 0,
    subsolarLabel: 'Equator (0°)',
    sunlightDistribution: 'Balanced between Northern and Southern Hemispheres',
    daylightBeginner:
      'Day and night are nearly equal in length almost everywhere on Earth as sunlight shines evenly on both hemispheres.',
    daylightDeep:
      'The terminator (day/night boundary) passes directly through both geographic poles. Geometric day and night are 12h each, though atmospheric refraction and the Sun’s apparent disc width give ~12h 06–08m of visible daylight.',
    summaryBeginner:
      "Earth's tilt points sideways relative to the Sun, bringing spring to the Northern Hemisphere and autumn to the Southern Hemisphere.",
    summaryDeep:
      "Solar declination crosses 0° moving northward. Neither pole is inclined toward the Sun, ending the 6-month polar night at the North Pole and beginning polar twilight at the South Pole.",
  },
  {
    id: 'june-solstice',
    name: 'June Solstice',
    shortName: 'Jun Solstice',
    approxDate: '~Jun 21',
    dayOfYear: ASTRONOMY.JUN_SOLSTICE_DAY,
    orbitalAngleRad: computeOrbitalState(ASTRONOMY.JUN_SOLSTICE_DAY).orbitalAngleRad,
    northernSeason: 'Summer',
    southernSeason: 'Winter',
    subsolarLatitudeDeg: ASTRONOMY.AXIAL_TILT_DEG,
    subsolarLabel: 'Tropic of Cancer (23.44°N)',
    sunlightDistribution: 'Northern Hemisphere receives higher-angle, longer-duration sunlight',
    daylightBeginner:
      'The Northern Hemisphere has its longest day of the year, while the Southern Hemisphere has its shortest day.',
    daylightDeep:
      'Subsolar point reaches +23.44°N. Everything north of the Arctic Circle (66.56°N) experiences 24-hour polar day; everything south of the Antarctic Circle (66.56°S) experiences polar night.',
    summaryBeginner:
      'The North Pole leans toward the Sun, giving places like India, Europe, and North America warm summer conditions while Australia enters winter.',
    summaryDeep:
      'Peak northern obliquity relative to the solar vector. Notably, Earth is near aphelion (~152.1 million km away, reached ~July 4), proving axial tilt — not distance — drives summer warmth.',
  },
  {
    id: 'september-equinox',
    name: 'September Equinox',
    shortName: 'Sep Equinox',
    approxDate: '~Sep 22',
    dayOfYear: ASTRONOMY.SEP_EQUINOX_DAY,
    orbitalAngleRad: computeOrbitalState(ASTRONOMY.SEP_EQUINOX_DAY).orbitalAngleRad,
    northernSeason: 'Autumn',
    southernSeason: 'Spring',
    subsolarLatitudeDeg: 0,
    subsolarLabel: 'Equator (0°)',
    sunlightDistribution: 'Balanced between Northern and Southern Hemispheres',
    daylightBeginner:
      'Both hemispheres share nearly equal daylight and darkness as the Sun sits directly above the equator.',
    daylightDeep:
      'Solar declination crosses 0° moving southward. The subsolar point again traces the equator; both hemispheres receive equal daily top-of-atmosphere insolation.',
    summaryBeginner:
      "Earth's axis again leans sideways to the Sun, starting autumn in the north and spring in the south.",
    summaryDeep:
      'Marks the onset of 6 months of polar night at the North Pole and polar day at the South Pole. Exact astronomical calendar dates vary between Sep 21 and Sep 24 due to leap-year cycles.',
  },
  {
    id: 'december-solstice',
    name: 'December Solstice',
    shortName: 'Dec Solstice',
    approxDate: '~Dec 21',
    dayOfYear: ASTRONOMY.DEC_SOLSTICE_DAY,
    orbitalAngleRad: computeOrbitalState(ASTRONOMY.DEC_SOLSTICE_DAY).orbitalAngleRad,
    northernSeason: 'Winter',
    southernSeason: 'Summer',
    subsolarLatitudeDeg: -ASTRONOMY.AXIAL_TILT_DEG,
    subsolarLabel: 'Tropic of Capricorn (23.44°S)',
    sunlightDistribution: 'Southern Hemisphere receives higher-angle, longer-duration sunlight',
    daylightBeginner:
      'The Southern Hemisphere enjoys its longest day of the year, while the Northern Hemisphere experiences its shortest day.',
    daylightDeep:
      'Subsolar point reaches −23.44°S. Regions south of the Antarctic Circle experience 24-hour polar day, while the Arctic Circle enters polar night.',
    summaryBeginner:
      'The South Pole leans toward the Sun, bringing summer to Australia and winter to India, the UK, and the United States.',
    summaryDeep:
      'Earth approaches perihelion (~147.1 million km, ~January 3) during Northern Hemisphere winter. This proximity slightly moderates northern winters and modestly raises peak insolation in southern summers (~6.9% higher flux than aphelion).',
  },
];

export const SEASONAL_EVENT_MAP = Object.fromEntries(
  SEASONAL_EVENTS.map((event) => [event.id, event])
) as Record<SeasonalEventData['id'], SeasonalEventData>;
