import { weekday } from "@/lib/dates";
import type { Person } from "@/lib/types";
import { personStyle } from "./person-style";

/** Beads on a string, one per day. Each half fills in when that person has. */
export function Garland({
  days,
  people,
  isDone,
  width,
}: {
  days: string[];
  people: Person[];
  isDone: (person: Person, day: string) => boolean;
  width: number;
}) {
  const gaps = days.flatMap((day) =>
    people.filter((p) => !isDone(p, day)).map((p) => `${p.name} is missing ${weekday(day)}`),
  );
  const label =
    `Last ${days.length} days. ` +
    (gaps.length ? `${gaps.join(", ")}.` : "Every day is filled in by both.");

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${width} 74`}
      width={width}
      height={74}
      className="block flex-none overflow-visible"
    >
      <path
        d={`M8 10Q${width / 2} 62 ${width - 8} 10`}
        className="fill-none stroke-ink"
        strokeWidth="2"
      />
      {days.map((day, i) => {
        const t = (i + 1) / (days.length + 1);
        const x = 8 + (width - 16) * t;
        const top = 10 + 104 * t * (1 - t) - 9; // follows the curve above
        return (
          <g key={day}>
            {people.map((person, side) => {
              const done = isDone(person, day);
              return (
                <path
                  key={person.id}
                  d={`M${x} ${top}a9 9 0 0 ${side} 0 18z`}
                  className={`stroke-ink ${done ? personStyle[person.id].fill : "fill-white"}`}
                  strokeWidth="1.6"
                  strokeDasharray={done ? undefined : "2.5 2.5"}
                />
              );
            })}
            <text
              x={x}
              y={top + 36}
              textAnchor="middle"
              className="fill-ink text-[14px] font-extrabold"
            >
              {weekday(day)[0]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
