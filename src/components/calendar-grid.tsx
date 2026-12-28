import Link from "next/link";
import { daysInMonth, longDate, shortDate, weekdayIndex } from "@/lib/dates";
import { computeStreak } from "@/lib/streak";
import type { Checkin, Person } from "@/lib/types";
import { TapGlow } from "./loading";
import { personStyle } from "./person-style";
import { doneLookup } from "./streak-banner";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function CalendarGrid({
  month,
  selected,
  me,
  people,
  checkins,
}: {
  month: string;
  selected: string;
  me: Person;
  people: Person[];
  checkins: Checkin[];
}) {
  const isDone = doneLookup(checkins);
  const firstDay = checkins[0]?.day; // check-ins come sorted by day
  const days = daysInMonth(month);
  const { oops } = computeStreak(people, checkins);

  return (
    <>
      <div className="grid grid-cols-7 gap-x-0.5 gap-y-1">
        {WEEKDAYS.map((name) => (
          <span key={name} className="text-center text-sm text-muted">
            {name}
          </span>
        ))}
        {days.map((day, i) => {
          const style = i === 0 ? { gridColumnStart: weekdayIndex(day) + 1 } : undefined;
          const box = "flex h-12 flex-col items-center justify-center gap-0.5 rounded-2xl";
          const number = Number(day.slice(8));
          if (day > me.today)
            return (
              <span key={day} style={style} className={`${box} text-muted/80`}>
                {number}
              </span>
            );

          const missing = people.filter((p) => !isDone(p, day)).map((p) => p.name);
          const started = firstDay !== undefined && day >= firstDay;
          const showDots = started && (day !== me.today || missing.length < people.length);
          const status = !showDots
            ? ""
            : missing.length
              ? `, ${missing.join(" and ")} missing`
              : ", both filled in";
          return (
            <Link
              key={day}
              href={`/calendar?day=${day}`}
              scroll={false}
              style={style}
              aria-label={longDate(day) + status}
              aria-current={day === selected ? "date" : undefined}
              className={`${box} relative isolate font-extrabold aria-[current=date]:bg-sun`}
            >
              <TapGlow className="rounded-2xl" />
              {number}
              {showDots && (
                <span className="flex gap-[3px]">
                  {people.map((p) => (
                    <i
                      key={p.id}
                      className={`size-2.5 rounded-full ${isDone(p, day) ? personStyle[p.id].dot : "border-2 border-[#c9b3a9]"}`}
                    />
                  ))}
                </span>
              )}
            </Link>
          );
        })}
      </div>
      {firstDay && days[days.length - 1] >= firstDay && (
        <p className="text-center text-sm text-muted">
          {oops[month]
            ? `Free oops used on ${shortDate(oops[month])}`
            : me.today.startsWith(month)
              ? "This month's free oops is still here"
              : "No free oops used"}
        </p>
      )}
    </>
  );
}
