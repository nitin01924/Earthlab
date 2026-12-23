import { ASTRONOMY } from './constants';
import type { GuidedTourStep } from '../types';

export const GUIDED_TOUR_STEPS: GuidedTourStep[] = [
  {
    id: 'axis',
    stepNumber: 1,
    title: "Understand Earth's axis",
    bodyBeginner:
      'Notice the glowing line passing through the North and South Poles. Earth doesn’t spin upright — it leans at an angle of 23.44°.',
    bodyDeep:
      'Earth’s rotational axis is inclined 23.4393° from the ecliptic plane normal. Crucially, this orientation stays fixed relative to distant stars (near Polaris) rather than pivoting toward the Sun.',
    highlightTarget: 'axis',
    dayOfYear: ASTRONOMY.JUN_SOLSTICE_DAY,
    cameraPreset: 'earth-closeup',
    ensureToggles: { showAxis: true, showEquator: true, showLabels: true },
    actionHint: 'Look at the tilted white axis pole passing through the North and South Poles.',
  },
  {
    id: 'orbit',
    stepNumber: 2,
    title: "Observe Earth's orbit",
    bodyBeginner:
      'Now zoom out to see the whole path around the Sun. Earth’s orbit is nearly a circle — distance changes very little all year.',
    bodyDeep:
      'Earth follows a Keplerian ellipse with eccentricity e = 0.0167. Distance varies only ~3.3% from perihelion (~147.1M km in Jan) to aphelion (~152.1M km in Jul).',
    highlightTarget: 'orbit',
    cameraPreset: 'overview',
    ensureToggles: { showOrbit: true, showAxis: true, showLabels: true },
    actionHint: 'Watch how the axis keeps pointing in the exact same direction all around the ring.',
  },
  {
    id: 'june',
    stepNumber: 3,
    title: 'Select June Solstice',
    bodyBeginner:
      'Around June 21, Earth is on the left side of the orbit here. Notice the North Pole leans directly toward the Sun.',
    bodyDeep:
      'At ~June 21, the dot product of the axis unit vector and the Sun-Earth vector reaches +sin(23.44°), placing the subsolar point directly over the Tropic of Cancer (23.44°N).',
    highlightTarget: 'north',
    dayOfYear: ASTRONOMY.JUN_SOLSTICE_DAY,
    cameraPreset: 'side-profile',
    hemisphere: 'northern',
    ensureToggles: { showSunlightRays: true, showAxis: true, showTropicCancer: true },
    actionHint: 'Follow the yellow sunlight rays striking the Northern Hemisphere directly.',
  },
  {
    id: 'north-hemisphere',
    stepNumber: 4,
    title: 'Observe the Northern Hemisphere',
    bodyBeginner:
      'The North Pole stays lit continuously as Earth spins! Countries like India, the UK, and the US get long days and strong summer sunlight.',
    bodyDeep:
      'Everything north of the Arctic Circle (66.56°N) lies completely inside the sunlit hemisphere throughout a full 24-hour rotation — producing the Midnight Sun.',
    highlightTarget: 'north',
    dayOfYear: ASTRONOMY.JUN_SOLSTICE_DAY,
    cameraPreset: 'earth-closeup',
    hemisphere: 'northern',
    ensureToggles: { showAxis: true, showArcticCircle: true, showSunlightRays: true },
    actionHint: 'Notice how much of the Arctic stays in daylight while Antarctica sits in darkness.',
  },
  {
    id: 'december',
    stepNumber: 5,
    title: 'Select December Solstice',
    bodyBeginner:
      'Six months later (~Dec 21), Earth has moved to the opposite side of the Sun. Because the axis didn’t turn, the North Pole now leans away.',
    bodyDeep:
      'Solar declination swings to −23.44°S (Tropic of Capricorn). Earth is actually closest to the Sun near this time (perihelion ~Jan 3), proving distance does not cause Northern summer.',
    highlightTarget: 'south',
    dayOfYear: ASTRONOMY.DEC_SOLSTICE_DAY,
    cameraPreset: 'side-profile',
    hemisphere: 'southern',
    ensureToggles: { showSunlightRays: true, showAxis: true, showTropicCapricorn: true },
    actionHint: 'Compare the angle of the axis relative to the Sun now vs. June!',
  },
  {
    id: 'compare',
    stepNumber: 6,
    title: 'Compare both hemispheres',
    bodyBeginner:
      'In December, Australia leans toward the Sun and enjoys summer while India, the UK, and the US lean away in winter.',
    bodyDeep:
      'Check the Hemisphere Comparison readout: noon solar altitude shifts by 2 × 23.44° = 46.88° between solstices, dramatically changing daylight duration and energy per square meter.',
    highlightTarget: 'hemispheres',
    dayOfYear: ASTRONOMY.DEC_SOLSTICE_DAY,
    cameraPreset: 'earth-closeup',
    hemisphere: 'southern',
    ensureToggles: { showLabels: true, showAxis: true },
    actionHint: 'Switch between India and Australia in the Day & Night panel to inspect exact angles.',
  },
  {
    id: 'reverse',
    stepNumber: 7,
    title: 'Why the seasons reverse',
    bodyBeginner:
      'Press Play and watch a full year. Earth’s fixed tilt plus its orbit around the Sun smoothly trades sunlight back and forth between north and south!',
    bodyDeep:
      'Seasons emerge strictly from geometry: fixed obliquity (23.44°) coupled with annual orbital revolution (365.2422 d) continuously modulates solar declination between +23.44° and −23.44°.',
    highlightTarget: 'orbit',
    cameraPreset: 'overview',
    ensureToggles: { showAxis: true, showOrbit: true, showSunlightRays: true },
    actionHint: 'Try playing the simulation or dragging the Date Slider to explore any day of the year.',
  },
];
