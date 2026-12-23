import { track } from '@vercel/analytics';

export type EarthLabEvent =
  | { name: 'simulation_started' }
  | { name: 'simulation_paused' }
  | { name: 'simulation_reset' }
  | { name: 'seasonal_event_selected'; properties: { event: string } }
  | { name: 'hemisphere_changed'; properties: { hemisphere: string } }
  | { name: 'location_selected'; properties: { location: string } }
  | { name: 'guided_tour_started' }
  | { name: 'guided_tour_completed' }
  | { name: 'learning_mode_changed'; properties: { mode: string } }
  | { name: 'camera_preset_selected'; properties: { preset: string } };

/**
 * Sends privacy-safe custom interaction events to Vercel Analytics.
 * No personally identifiable information is collected.
 * Safely no-ops during local development or when analytics is unavailable.
 */
export function trackEvent(event: EarthLabEvent): void {
  if (import.meta.env.DEV) return;
  try {
    if ('properties' in event) {
      track(event.name, event.properties);
    } else {
      track(event.name);
    }
  } catch {
    // Analytics must never break simulation functionality.
  }
}
