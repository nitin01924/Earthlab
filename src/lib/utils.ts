export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function wrapAngle(rad: number): number {
  const twoPi = Math.PI * 2;
  return ((rad % twoPi) + twoPi) % twoPi;
}

export function formatHoursToHM(hours: number): string {
  if (hours <= 0.01) return '0h 00m (Polar Night)';
  if (hours >= 23.99) return '24h 00m (Polar Day)';
  const totalMinutes = Math.round(hours * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export function formatDegrees(deg: number, decimals = 1): string {
  return `${deg.toFixed(decimals)}°`;
}

export function formatDayOfYearToDate(dayOfYear: number): string {
  // Reference non-leap astronomical year (365 days)
  const clampedDay = ((Math.round(dayOfYear) - 1) % 365 + 365) % 365;
  const date = new Date(Date.UTC(2025, 0, 1 + clampedDay));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatDayOfYearToMonth(dayOfYear: number): string {
  const clampedDay = ((Math.round(dayOfYear) - 1) % 365 + 365) % 365;
  const date = new Date(Date.UTC(2025, 0, 1 + clampedDay));
  return date.toLocaleDateString('en-US', {
    month: 'long',
    timeZone: 'UTC',
  });
}
