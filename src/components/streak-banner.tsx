import Link from "next/link";
import { addDays, shortDate, shortWeekday, weekday } from "@/lib/dates";
import { computeStreak } from "@/lib/streak";
import type { Checkin, Person } from "@/lib/types";
import { Character } from "./character";
import { Garland } from "./garland";

export const streakText = (count: number) =>
  count === 0 ? "Start a streak!" : `${count} ${count === 1 ? "day" : "days"} in a row`;

export function doneLookup(checkins: Checkin[]) {
  const done = new Set(checkins.map((c) => `${c.personId} ${c.day}`));
  return (person: Person, day: string) => done.has(`${person.id} ${day}`);
}

function statusText(
  me: Person,
  partner: Person,
  isDone: ReturnType<typeof doneLookup>,
) {
  if (!isDone(me, me.yesterday)) return `Tap to fill in your ${weekday(me.yesterday)}`;
  if (!isDone(partner, partner.yesterday))
    return `Waiting for ${partner.name} to fill in ${weekday(partner.yesterday)}`;
  return me.yesterday === partner.yesterday
    ? `${weekday(me.yesterday)} is filled in by both of you`
    : "You're both all caught up";
}

/**
 * The last day the streak looks at, which is over for both people. Late in the
 * evening in WIB it's already tomorrow in WIT, so for Dova it isn't yesterday.
 */
function untilText(me: Person, partner: Person) {
  const last = me.yesterday < partner.yesterday ? me.yesterday : partner.yesterday;
  const date = `${shortWeekday(last)} ${shortDate(last)}`;
  return `Counts up to ${last === me.yesterday ? `yesterday, ${date}` : date}`;
}

export function StreakBanner({
  me,
  partner,
  people,
  checkins,
  wide = false,
}: {
  me: Person;
  partner: Person;
  people: Person[];
  checkins: Checkin[];
  /** The laptop version: seven beads, with the count above them. */
  wide?: boolean;
}) {
  const { count } = computeStreak(people, checkins);
  const isDone = doneLookup(checkins);
  const beads = wide ? 7 : 4;
  const days = Array.from({ length: beads }, (_, i) => addDays(me.yesterday, i + 1 - beads));
  const [left, right] = people;
  const garland = (
    <Garland days={days} people={people} isDone={isDone} width={wide ? 290 : 190} />
  );
  const face = (person: Person) => (
    <Character
      person={person}
      asleep={!isDone(person, person.yesterday)}
      className={wide ? "size-23" : "size-23 max-[370px]:size-19 max-[340px]:size-16"}
    />
  );
  const status = statusText(me, partner, isDone);
  const until = (
    <div className="mx-auto w-fit rounded-full bg-white px-3.5 py-1 text-[15px]">
      {untilText(me, partner)}
    </div>
  );

  if (wide)
    return (
      <Link href="/yesterday" className="flex items-center">
        {face(left)}
        <div className="-mx-2 text-center">
          <div className="font-hand text-[32px] leading-none">{streakText(count)}</div>
          <div className="mt-1.5">{until}</div>
          {garland}
          <div className="mt-0.5">{status}</div>
        </div>
        {face(right)}
      </Link>
    );

  return (
    <Link href="/yesterday" className="block px-4 py-3.5 text-center">
      <div className="font-hand text-[46px] leading-none">{streakText(count)}</div>
      <div className="mt-2">{until}</div>
      <div className="mt-2 flex items-center justify-between">
        {face(left)}
        <div className="-mx-2.5">{garland}</div>
        {face(right)}
      </div>
      <div className="mt-2">{status}</div>
    </Link>
  );
}
