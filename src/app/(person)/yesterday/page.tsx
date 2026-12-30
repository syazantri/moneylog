import type { Metadata } from "next";
import Link from "next/link";
import { markNoSpending, undoNoSpending } from "@/app/actions";
import { Character } from "@/components/character";
import { Icon } from "@/components/icons";
import { doneLookup, streakText } from "@/components/streak-banner";
import { SubmitButton } from "@/components/submit-button";
import { getCheckins, getViewer } from "@/lib/data";
import { shortDate, weekday } from "@/lib/dates";
import { computeStreak } from "@/lib/streak";
import type { Person } from "@/lib/types";

export const metadata: Metadata = { title: "Yesterday · moneylog" };

const button = "grid min-h-15 w-full place-items-center rounded-full text-xl font-extrabold";

/**
 * The last day the streak looks at, which is over for both people. From 22.00
 * WIB it's already tomorrow in WIT, so for Dova it isn't yesterday.
 */
function untilText(me: Person, partner: Person) {
  const last = me.yesterday < partner.yesterday ? me.yesterday : partner.yesterday;
  return `Streak counts up to ${last === me.yesterday ? "yesterday, " : ""}${shortDate(last)}`;
}

export default async function YesterdayPage() {
  const [{ me, partner, people }, checkins] = await Promise.all([getViewer(), getCheckins()]);
  const isDone = doneLookup(checkins);
  const day = me.yesterday;
  const name = weekday(day);
  const mine = checkins.find((c) => c.personId === me.id && c.day === day);
  const partnerDone = isDone(partner, day);
  const { count } = computeStreak(people, checkins);

  let picture, title, text, actions;
  if (!mine) {
    const grown = computeStreak(people, [...checkins, { personId: me.id, day }]).count;
    picture = (
      <div className="grid size-59 place-items-center rounded-full bg-white">
        <Character person={me} asleep className="size-46" />
      </div>
    );
    title = `${me.name}, how was ${name}?`;
    text = !partnerDone
      ? `Your streak grows once you and ${partner.name} have both filled it in.`
      : grown > count
        ? `${partner.name}'s ${name} is already in. Add yours and your streak grows to ${grown} ${grown === 1 ? "day" : "days"}.`
        : `${partner.name}'s ${name} is already in. Now it's your turn.`;
    actions = (
      <>
        <Link href={`/add?day=${day}`} className={`${button} bg-ink text-white`}>
          Add {name}&apos;s spending
        </Link>
        <form action={markNoSpending.bind(null, day)}>
          <SubmitButton className={`${button} bg-white`}>No spending that day</SubmitButton>
        </form>
      </>
    );
  } else {
    picture = (
      <div className="flex rounded-[110px] bg-white px-5.5 pt-6.5 pb-8.5">
        {people.map((p) => (
          <Character
            key={p.id}
            person={p}
            asleep={!isDone(p, day) && p.today !== day}
            className="size-37.5 last:-ml-2.5 max-[370px]:size-30"
          />
        ))}
      </div>
    );
    title = !partnerDone ? `Your ${name} is in!` : count ? streakText(count) : `${name} is in!`;
    text = partnerDone
      ? `${name} is filled in by both of you.`
      : partner.today === day
        ? `It's still ${name} for ${partner.name}, so there's plenty of time.`
        : `Now we're waiting for ${partner.name}.`;
    actions = (
      <>
        <Link href="/" className={`${button} bg-ink text-white`}>
          Back to today
        </Link>
        {mine.noSpending && (
          <form action={undoNoSpending.bind(null, day)}>
            <SubmitButton className={`${button} bg-white`}>Undo</SubmitButton>
          </form>
        )}
      </>
    );
  }

  return (
    <main className="min-h-dvh">
      <div className="mx-auto flex min-h-dvh max-w-md flex-col lg:min-h-200">
        <header className="px-4 pt-4.5">
          <Link href="/" aria-label="Back to today" className="grid size-11 place-items-center">
            <Icon name="back" className="size-7" />
          </Link>
        </header>
        <div className="flex flex-1 flex-col items-center px-6 pb-7 text-center">
          <div className="mt-4.5 short:mt-0">{picture}</div>
          <h1 className="mt-7.5 font-hand text-[44px] leading-none short:mt-4">{title}</h1>
          <p className="mt-3.5 text-[19px]">{text}</p>
          <p className="mt-4 mb-6 rounded-full bg-white px-3.5 py-1.5 text-[15px] max-[340px]:text-[14px]">
            {untilText(me, partner)}
          </p>
          <div className="mt-auto flex w-full flex-col gap-3">{actions}</div>
        </div>
      </div>
    </main>
  );
}
