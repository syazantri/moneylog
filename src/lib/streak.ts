import { addDays, monthOf } from "./dates";
import type { Checkin, Person } from "./types";

type Clock = Pick<Person, "id" | "yesterday">;

export type Streak = {
  count: number;
  /** The day that used up each month's free oops, keyed by "YYYY-MM". */
  oops: Record<string, string>;
};

/**
 * The shared streak, worked out from check-ins every time.
 *
 * - A day counts once everyone has checked in for it.
 * - It only looks at days that are over for everyone, so today never counts.
 * - A day is missed once someone without a check-in can no longer fill it in as
 *   their "yesterday". Until then it's still open and changes nothing.
 * - The first miss each month is forgiven: the streak stays but doesn't grow.
 *   The next miss that month sets it back to 0. An oops is only used up when
 *   there's a streak to save.
 */
export function computeStreak(
  people: Clock[],
  checkins: Pick<Checkin, "personId" | "day">[],
): Streak {
  const streak: Streak = { count: 0, oops: {} };
  if (checkins.length === 0) return streak;

  const done = new Set(checkins.map((c) => `${c.personId} ${c.day}`));
  const first = checkins.reduce((a, c) => (c.day < a ? c.day : a), checkins[0].day);
  const last = people.reduce(
    (a, p) => (p.yesterday < a ? p.yesterday : a),
    people[0].yesterday,
  );

  for (let day = first; day <= last; day = addDays(day, 1)) {
    const missing = people.filter((p) => !done.has(`${p.id} ${day}`));
    if (missing.length === 0) {
      streak.count += 1;
    } else if (missing.some((p) => day < p.yesterday)) {
      const month = monthOf(day);
      if (streak.count > 0 && !streak.oops[month]) streak.oops[month] = day;
      else streak.count = 0;
    }
  }
  return streak;
}
