/**
 * Returns true when the viewer's local clock is in the first hour of January 1st
 * (12:00 AM to 12:59 AM), so every timezone worldwide sees the New Year
 * cinematic right at midnight local time.
 */
export function isNewYearMidnightWindow(date: Date = new Date()): boolean {
  return date.getMonth() === 0 && date.getDate() === 1 && date.getHours() === 0;
}

/**
 * Returns milliseconds remaining until the next local 12:00 AM New Year transition,
 * capped so timers remain safe for setTimeout.
 */
export function getNewYearYearLabel(date: Date = new Date()): number {
  if (date.getMonth() === 0 && date.getDate() <= 7) {
    return date.getFullYear();
  }
  return date.getFullYear() + 1;
}

export function shouldShowNewYearFromUrl(search: string): boolean {
  try {
    const params = new URLSearchParams(search);
    return params.get('newyear') === '1';
  } catch {
    return false;
  }
}
