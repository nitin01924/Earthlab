import { create } from 'zustand';
import { ASTRONOMY } from '../data/constants';
import { SEASONAL_EVENT_MAP } from '../data/seasonalEvents';
import { GUIDED_TOUR_STEPS } from '../data/guidedTour';
import { normalizeDayOfYear } from '../utils/astronomy';
import { trackEvent } from '@/lib/analytics';
import type {
  CameraPresetId,
  Hemisphere,
  LearningMode,
  LocationId,
  SeasonalEventId,
  VisualizationToggles,
} from '../types';

export interface SeasonsStoreState {
  // Orbital progression & playback
  dayOfYear: number;
  isPlaying: boolean;
  speedDaysPerSecond: number;
  isEarthSpinning: boolean;
  earthRotationSpeed: number;
  earthRotationY: number;
  isEarthSelected: boolean;

  // Educational & selection state
  learningMode: LearningMode;
  selectedHemisphere: Hemisphere;
  selectedLocationId: LocationId;

  // Visualization overlays
  toggles: VisualizationToggles;

  // Camera control trigger (incrementing nonce lets camera controller respond cleanly)
  cameraPreset: CameraPresetId;
  cameraRequestNonce: number;
  zoomRequest: { dir: 'in' | 'out'; nonce: number };

  // Guided tour
  isTourActive: boolean;
  tourStepIndex: number;

  // Cinematic Experience ("EarthLab Experiences")
  isExperienceActive: boolean;
  experienceSceneIndex: number;
  experienceIsPlaying: boolean;
  experienceSpeed: number;
  narrationEnabled: boolean;
  captionsEnabled: boolean;

  // Interactive globe region & Google Earth-style place inspection
  selectedGeoPick: { latDeg: number; lonDeg: number } | null;
  focusedPlace: {
    kind: 'country' | 'continent';
    id: string;
    lat: number;
    lon: number;
    name: string;
  } | null;
  flyToRequest: { lat: number; lon: number; nonce: number } | null;

  // Actions
  setDayOfYear: (day: number) => void;
  advanceDay: (deltaDays: number) => void;
  setIsPlaying: (playing: boolean) => void;
  togglePlaying: () => void;
  setSpeed: (daysPerSec: number) => void;
  setEarthSpinning: (spinning: boolean) => void;
  setEarthRotationSpeed: (multiplier: number) => void;
  setEarthRotationY: (rad: number) => void;
  setEarthSelected: (selected: boolean) => void;
  toggleEarthSelected: () => void;
  selectSeasonalEvent: (eventId: SeasonalEventId) => void;
  setLearningMode: (mode: LearningMode) => void;
  setSelectedHemisphere: (hemisphere: Hemisphere) => void;
  setSelectedLocation: (locationId: LocationId) => void;
  toggleVisual: (key: keyof VisualizationToggles) => void;
  requestCameraPreset: (preset: CameraPresetId) => void;
  requestZoom: (dir: 'in' | 'out') => void;
  resetSimulation: () => void;

  // Guided tour actions
  startTour: () => void;
  endTour: (completed?: boolean) => void;
  goToTourStep: (index: number) => void;
  nextTourStep: () => void;
  prevTourStep: () => void;

  // Cinematic experience actions
  startExperience: () => void;
  exitExperience: () => void;
  setExperienceScene: (index: number) => void;
  setExperiencePlaying: (playing: boolean) => void;
  setExperienceSpeed: (speed: number) => void;
  toggleNarration: () => void;
  toggleCaptions: () => void;
  setSelectedGeoPick: (pick: { latDeg: number; lonDeg: number } | null) => void;
  setFocusedPlace: (place: SeasonsStoreState['focusedPlace']) => void;
  requestFlyTo: (lat: number, lon: number) => void;
}

const DEFAULT_TOGGLES: VisualizationToggles = {
  showAxis: true,
  showOrbit: true,
  showOrbitalPlane: false,
  showEquatorialPlane: false,
  showSunlightRays: true,
  showEquator: true,
  showTropicCancer: true,
  showTropicCapricorn: true,
  showArcticCircle: true,
  showAntarcticCircle: true,
  showLabels: true,
  showBorders: true,
  showPlaceLabels: true,
  showClouds: true,
  showCityLights: true,
  showAtmosphere: true,
};

export const useSeasonsStore = create<SeasonsStoreState>((set, get) => ({
  // Start on June Solstice so visitors immediately see the vivid tilted illumination!
  dayOfYear: ASTRONOMY.JUN_SOLSTICE_DAY,
  isPlaying: false,
  speedDaysPerSecond: 18,
  isEarthSpinning: true,
  earthRotationSpeed: 1,
  earthRotationY: -2.6, // Positions Asia/India near noon-afternoon lighting initially
  isEarthSelected: false,

  learningMode: 'beginner',
  selectedHemisphere: 'northern',
  selectedLocationId: 'india',

  toggles: { ...DEFAULT_TOGGLES },

  cameraPreset: 'overview',
  cameraRequestNonce: 0,
  zoomRequest: { dir: 'in', nonce: 0 },

  isTourActive: false,
  tourStepIndex: 0,

  isExperienceActive: false,
  experienceSceneIndex: 0,
  experienceIsPlaying: false,
  experienceSpeed: 1,
  narrationEnabled: true,
  captionsEnabled: true,

  selectedGeoPick: null,
  focusedPlace: null,
  flyToRequest: null,

  setDayOfYear: (day) => set({ dayOfYear: normalizeDayOfYear(day) }),

  advanceDay: (deltaDays) =>
    set((state) => ({
      dayOfYear: normalizeDayOfYear(state.dayOfYear + deltaDays),
    })),

  setIsPlaying: (playing) => {
    trackEvent({ name: playing ? 'simulation_started' : 'simulation_paused' });
    set({ isPlaying: playing });
  },

  togglePlaying: () => {
    const next = !get().isPlaying;
    trackEvent({ name: next ? 'simulation_started' : 'simulation_paused' });
    set({ isPlaying: next });
  },

  setSpeed: (speedDaysPerSecond) => set({ speedDaysPerSecond }),

  setEarthSpinning: (isEarthSpinning) =>
    set((state) => ({
      isEarthSpinning,
      earthRotationSpeed:
        isEarthSpinning && state.earthRotationSpeed === 0 ? 1 : state.earthRotationSpeed,
    })),

  setEarthRotationSpeed: (rawSpeed) => {
    const speed = Math.max(0, Math.min(10, Number(rawSpeed.toFixed(2))));
    set({
      earthRotationSpeed: speed,
      isEarthSpinning: speed > 0,
    });
  },

  setEarthRotationY: (earthRotationY) => set({ earthRotationY }),

  setEarthSelected: (isEarthSelected) => set({ isEarthSelected }),

  toggleEarthSelected: () => set((state) => ({ isEarthSelected: !state.isEarthSelected })),

  selectSeasonalEvent: (eventId) => {
    const ev = SEASONAL_EVENT_MAP[eventId];
    trackEvent({ name: 'seasonal_event_selected', properties: { event: eventId } });
    set({
      dayOfYear: ev.dayOfYear,
      isPlaying: false,
    });
  },

  setLearningMode: (learningMode) => {
    trackEvent({ name: 'learning_mode_changed', properties: { mode: learningMode } });
    set({ learningMode });
  },

  setSelectedHemisphere: (selectedHemisphere) => {
    trackEvent({ name: 'hemisphere_changed', properties: { hemisphere: selectedHemisphere } });
    set({ selectedHemisphere });
  },

  setSelectedLocation: (selectedLocationId) => {
    trackEvent({ name: 'location_selected', properties: { location: selectedLocationId } });
    set({ selectedLocationId });
  },

  toggleVisual: (key) =>
    set((state) => ({
      toggles: {
        ...state.toggles,
        [key]: !state.toggles[key],
      },
    })),

  requestCameraPreset: (cameraPreset) => {
    trackEvent({ name: 'camera_preset_selected', properties: { preset: cameraPreset } });
    set((state) => ({
      cameraPreset,
      cameraRequestNonce: state.cameraRequestNonce + 1,
    }));
  },

  requestZoom: (dir) =>
    set((state) => ({
      zoomRequest: { dir, nonce: state.zoomRequest.nonce + 1 },
    })),

  resetSimulation: () => {
    trackEvent({ name: 'simulation_reset' });
    set((state) => ({
      dayOfYear: ASTRONOMY.JUN_SOLSTICE_DAY,
      isPlaying: false,
      speedDaysPerSecond: 18,
      isEarthSpinning: true,
      earthRotationSpeed: 1,
      isEarthSelected: false,
      toggles: { ...DEFAULT_TOGGLES },
      cameraPreset: 'overview',
      cameraRequestNonce: state.cameraRequestNonce + 1,
      isTourActive: false,
      tourStepIndex: 0,
    }));
  },

  startTour: () => {
    trackEvent({ name: 'guided_tour_started' });
    const first = GUIDED_TOUR_STEPS[0];
    set((state) => ({
      isTourActive: true,
      isExperienceActive: false,
      experienceIsPlaying: false,
      tourStepIndex: 0,
      isPlaying: false,
      dayOfYear: first.dayOfYear ?? state.dayOfYear,
      selectedHemisphere: first.hemisphere ?? state.selectedHemisphere,
      toggles: { ...state.toggles, ...(first.ensureToggles ?? {}) },
      cameraPreset: first.cameraPreset,
      cameraRequestNonce: state.cameraRequestNonce + 1,
    }));
  },

  endTour: (completed = false) => {
    if (completed) trackEvent({ name: 'guided_tour_completed' });
    set({ isTourActive: false });
  },

  goToTourStep: (index) => {
    const clamped = Math.max(0, Math.min(GUIDED_TOUR_STEPS.length - 1, index));
    const step = GUIDED_TOUR_STEPS[clamped];
    set((state) => ({
      tourStepIndex: clamped,
      isPlaying: false,
      dayOfYear: step.dayOfYear ?? state.dayOfYear,
      selectedHemisphere: step.hemisphere ?? state.selectedHemisphere,
      toggles: { ...state.toggles, ...(step.ensureToggles ?? {}) },
      cameraPreset: step.cameraPreset,
      cameraRequestNonce: state.cameraRequestNonce + 1,
    }));
  },

  nextTourStep: () => {
    const { tourStepIndex, goToTourStep, endTour } = get();
    if (tourStepIndex >= GUIDED_TOUR_STEPS.length - 1) {
      endTour(true);
    } else {
      goToTourStep(tourStepIndex + 1);
    }
  },

  prevTourStep: () => {
    const { tourStepIndex, goToTourStep } = get();
    if (tourStepIndex > 0) {
      goToTourStep(tourStepIndex - 1);
    }
  },

  startExperience: () =>
    set({
      isExperienceActive: true,
      isTourActive: false,
      experienceSceneIndex: 0,
      experienceIsPlaying: true,
      isPlaying: false,
    }),

  exitExperience: () =>
    set((state) => ({
      isExperienceActive: false,
      experienceIsPlaying: false,
      cameraPreset: 'overview',
      cameraRequestNonce: state.cameraRequestNonce + 1,
    })),

  setExperienceScene: (index) =>
    set({
      experienceSceneIndex: Math.max(0, Math.min(7, index)),
    }),

  setExperiencePlaying: (experienceIsPlaying) => set({ experienceIsPlaying }),

  setExperienceSpeed: (experienceSpeed) => set({ experienceSpeed }),

  toggleNarration: () => set((state) => ({ narrationEnabled: !state.narrationEnabled })),

  toggleCaptions: () => set((state) => ({ captionsEnabled: !state.captionsEnabled })),

  setSelectedGeoPick: (selectedGeoPick) => set({ selectedGeoPick }),

  setFocusedPlace: (focusedPlace) => set({ focusedPlace }),

  requestFlyTo: (lat, lon) =>
    set((state) => ({
      isEarthSelected: true,
      flyToRequest: { lat, lon, nonce: (state.flyToRequest?.nonce ?? 0) + 1 },
    })),
}));
