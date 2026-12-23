import { describe, expect, it } from 'vitest';
import { ASTRONOMY } from '../data/constants';
import {
  computeDaylightHours,
  computeNoonSolarAltitude,
  computeOrbitalState,
  EARTH_AXIS_UNIT,
  evaluateLocationSolarStatus,
  getSeasonForDay,
  latLonToSpherePosition,
} from './astronomy';

describe('EarthLab Orbital & Seasonal Astronomy Engine', () => {
  it('maintains an exact 23.4393° fixed unit axial tilt vector', () => {
    const len = Math.hypot(EARTH_AXIS_UNIT[0], EARTH_AXIS_UNIT[1], EARTH_AXIS_UNIT[2]);
    expect(len).toBeCloseTo(1, 6);
    const tiltFromVerticalDeg = (Math.acos(EARTH_AXIS_UNIT[1]) * 180) / Math.PI;
    expect(tiltFromVerticalDeg).toBeCloseTo(ASTRONOMY.AXIAL_TILT_DEG, 4);
  });

  it('places December Solstice at peak negative declination (~-23.44°)', () => {
    const state = computeOrbitalState(ASTRONOMY.DEC_SOLSTICE_DAY);
    expect(state.solarDeclinationDeg).toBeCloseTo(-ASTRONOMY.AXIAL_TILT_DEG, 1);
    expect(state.northernSeason).toBe('Winter');
    expect(state.southernSeason).toBe('Summer');
  });

  it('places June Solstice at peak positive declination (~+23.44°)', () => {
    const state = computeOrbitalState(ASTRONOMY.JUN_SOLSTICE_DAY);
    expect(state.solarDeclinationDeg).toBeGreaterThan(23.0);
    expect(state.solarDeclinationDeg).toBeLessThanOrEqual(ASTRONOMY.AXIAL_TILT_DEG + 0.01);
    expect(state.northernSeason).toBe('Summer');
    expect(state.southernSeason).toBe('Winter');
  });

  it('places March and September Equinoxes near 0° solar declination', () => {
    const march = computeOrbitalState(ASTRONOMY.MAR_EQUINOX_DAY);
    const sep = computeOrbitalState(ASTRONOMY.SEP_EQUINOX_DAY);
    expect(Math.abs(march.solarDeclinationDeg)).toBeLessThan(1.5);
    expect(Math.abs(sep.solarDeclinationDeg)).toBeLessThan(1.5);
    expect(march.northernSeason).toBe('Spring');
    expect(march.southernSeason).toBe('Autumn');
    expect(sep.northernSeason).toBe('Autumn');
    expect(sep.southernSeason).toBe('Spring');
  });

  it('models perihelion closer to the Sun in early January (Northern winter)', () => {
    const perihelion = computeOrbitalState(ASTRONOMY.PERIHELION_DAY);
    const aphelion = computeOrbitalState(ASTRONOMY.APHELION_DAY);
    expect(perihelion.distanceAU).toBeCloseTo(1 - ASTRONOMY.ORBITAL_ECCENTRICITY, 4);
    expect(aphelion.distanceAU).toBeCloseTo(1 + ASTRONOMY.ORBITAL_ECCENTRICITY, 4);
    expect(perihelion.distanceMillionKm).toBeLessThan(aphelion.distanceMillionKm);
    expect(perihelion.northernSeason).toBe('Winter');
    expect(aphelion.northernSeason).toBe('Summer');
    expect(perihelion.orbitalSpeedKmS).toBeGreaterThan(aphelion.orbitalSpeedKmS);
  });

  it('always assigns opposite seasons to Northern and Southern Hemispheres', () => {
    const pairs: Record<string, string> = {
      Spring: 'Autumn',
      Summer: 'Winter',
      Autumn: 'Spring',
      Winter: 'Summer',
    };
    for (let day = 1; day <= 365; day += 7) {
      const n = getSeasonForDay(day, 'northern');
      const s = getSeasonForDay(day, 'southern');
      expect(s).toBe(pairs[n]);
    }
  });

  it('computes accurate daylight hours across equator, mid-latitudes, and poles', () => {
    // Equator always has ~12h geometric daylight
    expect(computeDaylightHours(0, 23.44)).toBeCloseTo(12, 2);
    expect(computeDaylightHours(0, -23.44)).toBeCloseTo(12, 2);

    // Equinox gives ~12h everywhere
    expect(computeDaylightHours(51.51, 0)).toBeCloseTo(12, 2);
    expect(computeDaylightHours(-33.8, 0)).toBeCloseTo(12, 2);

    // Arctic & Antarctic polar day/night on June Solstice
    expect(computeDaylightHours(75, 23.44)).toBe(24);
    expect(computeDaylightHours(-75, 23.44)).toBe(0);

    // Opposite on December Solstice
    expect(computeDaylightHours(75, -23.44)).toBe(0);
    expect(computeDaylightHours(-75, -23.44)).toBe(24);
  });

  it('computes correct solar noon altitude shift of 2x obliquity across solstices', () => {
    const lat = 38.5; // Central US
    const junNoon = computeNoonSolarAltitude(lat, ASTRONOMY.AXIAL_TILT_DEG);
    const decNoon = computeNoonSolarAltitude(lat, -ASTRONOMY.AXIAL_TILT_DEG);
    expect(junNoon - decNoon).toBeCloseTo(2 * ASTRONOMY.AXIAL_TILT_DEG, 2);
  });

  it('maps India and Australia to accurate spherical coordinates & opposite solar seasons', () => {
    const indiaPos = latLonToSpherePosition(21.15, 79.09, 1);
    const ausPos = latLonToSpherePosition(-23.7, 133.88, 1);
    expect(indiaPos[1]).toBeGreaterThan(0); // North of equator
    expect(ausPos[1]).toBeLessThan(0); // South of equator

    const juneState = computeOrbitalState(ASTRONOMY.JUN_SOLSTICE_DAY);
    const indiaStatus = evaluateLocationSolarStatus(21.15, 79.09, 0, juneState);
    const ausStatus = evaluateLocationSolarStatus(-23.7, 133.88, 0, juneState);
    expect(indiaStatus.season).toBe('Summer');
    expect(ausStatus.season).toBe('Winter');
    expect(indiaStatus.daylightHours).toBeGreaterThan(12);
    expect(ausStatus.daylightHours).toBeLessThan(12);
  });
});
