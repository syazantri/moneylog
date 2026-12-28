// Days are plain "YYYY-MM-DD" strings and times are "HH:MM", always on a
// person's own clock. Keeping them as strings avoids time zone surprises.

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export function clockIn(timezone: string, now: Date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return {
    day: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
  };
}

function toUtc(day: string) {
  return new Date(`${day}T00:00:00Z`);
}

export function addDays(day: string, amount: number) {
  const date = toUtc(day);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

/** True for real calendar days only, so "2026-02-30" is rejected. */
export function isDay(value: unknown): value is string {
  if (typeof value !== "string" || !DAY.test(value)) return false;
  const date = toUtc(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function isTime(value: unknown): value is string {
  return typeof value === "string" && TIME.test(value);
}

export function monthOf(day: string) {
  return day.slice(0, 7);
}

export function isMonth(value: unknown): value is string {
  return typeof value === "string" && isDay(`${value}-01`);
}

export function addMonths(month: string, amount: number) {
  const date = toUtc(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + amount);
  return date.toISOString().slice(0, 7);
}

export function daysInMonth(month: string) {
  const count = Number(addDays(`${addMonths(month, 1)}-01`, -1).slice(8));
  return Array.from(
    { length: count },
    (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`,
  );
}

/** Monday is 0, Sunday is 6. */
export function weekdayIndex(day: string) {
  return (toUtc(day).getUTCDay() + 6) % 7;
}

function format(day: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(
    toUtc(day),
  );
}

export const weekday = (day: string) => format(day, { weekday: "long" });
export const shortWeekday = (day: string) => format(day, { weekday: "short" });
/** "28 Dec" */
export const shortDate = (day: string) =>
  `${Number(day.slice(8))} ${format(day, { month: "long" }).slice(0, 3)}`;
/** "28 December" */
export const longDate = (day: string) =>
  format(day, { day: "numeric", month: "long" });

/** "December", or "December 2025" when it isn't this year. */
export function monthName(month: string, thisYear: string) {
  const name = format(`${month}-01`, { month: "long" });
  return month.startsWith(thisYear) ? name : `${name} ${month.slice(0, 4)}`;
}

const ZONE_LABELS: Record<string, string> = {
  "Asia/Jakarta": "WIB",
  "Asia/Pontianak": "WIB",
  "Asia/Makassar": "WITA",
  "Asia/Jayapura": "WIT",
};

export const zoneLabel = (timezone: string) => ZONE_LABELS[timezone] ?? "";
