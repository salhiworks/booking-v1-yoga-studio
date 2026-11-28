// The business wall clock: "now" and "today" for booking rules follow the
// business time zone (settings.time_zone), never the visitor browser zone.
export const DEFAULT_TIME_ZONE = "America/New_York";

function wallClockParts(timeZone: string): Intl.DateTimeFormatPart[] {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date());
}

/**
 * Returns a naive local Date whose components are the current business date
 * and time, so it compares correctly with the slot Dates built from
 * appointment_date + start_time. Missing or invalid zones fall back to
 * DEFAULT_TIME_ZONE.
 */
export function businessNow(timeZone?: string | null): Date {
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = wallClockParts(timeZone || DEFAULT_TIME_ZONE);
  } catch {
    parts = wallClockParts(DEFAULT_TIME_ZONE);
  }
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return new Date(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
}
