// All guest/staff-facing dates render in the hotel's timezone, not the server's.
// NEXT_PUBLIC_ so the same value is inlined into server and client bundles.
export const DISPLAY_TZ = process.env.NEXT_PUBLIC_DISPLAY_TZ || "Australia/Sydney";
export const DISPLAY_LOCALE = "en-AU";

export function formatInDisplayTz(date: Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(DISPLAY_LOCALE, { timeZone: DISPLAY_TZ, ...options }).format(date);
}

function tzOffsetMs(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  }).formatToParts(date);
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

// 23:59:59.999 tonight in DISPLAY_TZ, as an absolute instant.
export function endOfTodayInDisplayTz(now: Date = new Date()): Date {
  const offset = tzOffsetMs(now, DISPLAY_TZ);
  const local = new Date(now.getTime() + offset);
  local.setUTCHours(23, 59, 59, 999);
  return new Date(local.getTime() - offset);
}

/** Hour of day (0-23) in the display timezone, for greetings. */
export function displayHour(date: Date = new Date()): number {
  return parseInt(
    new Intl.DateTimeFormat("en-US", { timeZone: DISPLAY_TZ, hour: "numeric", hour12: false }).format(date),
    10
  ) % 24;
}

/** "Good morning" / "Good afternoon" / "Good evening" in the hotel's timezone. */
export function timeGreeting(date: Date = new Date()): string {
  const h = displayHour(date);
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}
