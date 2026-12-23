import type { EarthLabModule } from './types';

/**
 * Central module registry.
 * Future educational modules can be registered here and paired with a route
 * in src/app/router.tsx without refactoring existing features.
 */
export const MODULE_REGISTRY: EarthLabModule[] = [
  {
    id: 'seasons',
    title: "Earth's Seasons & Axial Tilt",
    shortTitle: 'Seasons Simulator',
    subtitle: 'Interactive 3D Orbital Mechanics',
    description:
      "Explore how Earth's fixed 23.44° axial tilt and annual revolution around the Sun shape equinoxes, solstices, daylight duration, and opposite seasons across hemispheres.",
    status: 'live',
    category: 'astronomy',
    route: '/explore/seasons',
    topics: [
      '23.44° axial tilt',
      'Solstices & equinoxes',
      'Day/night cycle',
      'Hemisphere comparison',
      'Solar incidence angle',
    ],
    accentColor: '#55B9F5',
    iconName: 'sun',
    featured: true,
  },
  {
    id: 'earth-explorer',
    title: 'Earth Explorer',
    shortTitle: 'Earth Structure',
    subtitle: 'Planned Module A',
    description:
      "Cutaway visualization of Earth's interior layers alongside tectonic plate boundaries, continents, oceans, coordinate grids, and the geomagnetic field.",
    status: 'planned',
    category: 'planetology',
    route: '/explore#earth-explorer',
    topics: [
      'Crust, mantle & cores',
      'Tectonic plates',
      'Continents & oceans',
      'Latitude & longitude',
      'Magnetic field',
    ],
    accentColor: '#72A8D8',
    iconName: 'globe',
  },
  {
    id: 'weather-water-cycle',
    title: 'Weather & Water Cycle',
    shortTitle: 'Weather & Water',
    subtitle: 'Planned Module B',
    description:
      'Interactive atmospheric circulation demonstrating evaporation, condensation, precipitation, monsoons, pressure systems, and cyclonic rotation.',
    status: 'planned',
    category: 'atmosphere',
    route: '/explore#weather-water-cycle',
    topics: [
      'Evaporation & condensation',
      'Precipitation',
      'Atmospheric pressure',
      'Global winds & monsoons',
      'Cyclones',
    ],
    accentColor: '#6EC8E8',
    iconName: 'cloud-rain',
  },
  {
    id: 'atmosphere-explorer',
    title: 'Atmosphere Explorer',
    shortTitle: 'Atmosphere',
    subtitle: 'Planned Module C',
    description:
      'Layered cross-section from the troposphere to the exosphere explaining temperature inversions, ozone absorption, and the greenhouse energy balance.',
    status: 'planned',
    category: 'atmosphere',
    route: '/explore#atmosphere-explorer',
    topics: [
      'Troposphere to exosphere',
      'Ozone layer',
      'Greenhouse effect',
      'Rayleigh scattering',
    ],
    accentColor: '#8FBDF7',
    iconName: 'layers',
  },
  {
    id: 'climate-geography',
    title: 'Climate & Geography',
    shortTitle: 'Climate & Biomes',
    subtitle: 'Planned Module D',
    description:
      'Global distribution of climate zones, biomes, major deserts, rainforests, ocean currents, mountain barriers, and polar regions.',
    status: 'planned',
    category: 'climate',
    route: '/explore#climate-geography',
    topics: [
      'Climate zones & biomes',
      'Deserts & rainforests',
      'Ocean currents',
      'Polar regions & mountains',
    ],
    accentColor: '#5BC4A8',
    iconName: 'compass',
  },
  {
    id: 'solar-system',
    title: 'Solar System',
    shortTitle: 'Solar System',
    subtitle: 'Planned Module E',
    description:
      'Comparative planetary orbits, axial tilts, sidereal periods, moons, and lunar/solar eclipse geometry across our solar neighborhood.',
    status: 'planned',
    category: 'astronomy',
    route: '/explore#solar-system',
    topics: [
      'Planetary orbits',
      'Axial tilts compared',
      'Rotation periods',
      'Moons & eclipses',
    ],
    accentColor: '#F5B955',
    iconName: 'orbit',
  },
];

export function getLiveModules(): EarthLabModule[] {
  return MODULE_REGISTRY.filter((m) => m.status === 'live');
}

export function getPlannedModules(): EarthLabModule[] {
  return MODULE_REGISTRY.filter((m) => m.status === 'planned');
}
