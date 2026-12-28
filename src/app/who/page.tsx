import type { Metadata } from "next";
import { choosePerson } from "@/app/actions";
import { Character } from "@/components/character";
import { personStyle } from "@/components/person-style";
import { SubmitButton } from "@/components/submit-button";
import { getPeople } from "@/lib/data";

export const metadata: Metadata = { title: "Who's this? · moneylog" };

export default async function WhoPage() {
  const people = await getPeople();
  return (
    <main className="flex min-h-dvh flex-col bg-sun">
      <div className="px-6 pt-14 pb-10 text-center">
        <h1 className="font-hand text-[54px] leading-none">Who&apos;s this?</h1>
        <p className="mt-3 text-[19px]">Tap your name once. This device will remember you.</p>
      </div>
      <form action={choosePerson} className="flex flex-1">
        {people.map((person) => (
          <SubmitButton
            key={person.id}
            name="who"
            value={person.id}
            className={`flex flex-1 flex-col items-center justify-center gap-3 font-hand text-[42px] -outline-offset-8 ${personStyle[person.id].bg}`}
          >
            <span className="grid size-39 place-items-center rounded-full bg-white">
              <Character person={person} className="size-30" />
            </span>
            {person.name}
          </SubmitButton>
        ))}
      </form>
    </main>
  );
}
