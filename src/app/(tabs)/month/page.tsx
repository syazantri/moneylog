import type { Metadata } from "next";
import { CategoryBars } from "@/components/category-bars";
import { Character } from "@/components/character";
import { DownloadButton } from "@/components/download-button";
import { LaptopBoard } from "@/components/laptop-board";
import { MonthSwitcher } from "@/components/month-switcher";
import { personStyle } from "@/components/person-style";
import { getBoard } from "@/lib/board";
import { monthOf } from "@/lib/dates";
import { rupiah } from "@/lib/money";

export const metadata: Metadata = { title: "Month · moneylog" };

export default async function MonthPage({ searchParams }: PageProps<"/month">) {
  const board = await getBoard({ month: (await searchParams).month });
  const { me, people, month, totals } = board;
  return (
    <>
      <LaptopBoard {...board} />
      <div className="flex flex-1 flex-col lg:hidden">
        <header className="relative bg-sun px-3 pt-4 pb-3.5 text-center">
          <MonthSwitcher month={month} today={me.today} hrefFor={(m) => `/month?month=${m}`} />
          <div className="mt-2 font-hand text-[46px] leading-none">Rp {rupiah(totals.total)}</div>
          <div className="mt-1">
            spent by both of you{month === monthOf(me.today) && " so far"}
          </div>
          <DownloadButton className="absolute right-3 bottom-1" />
        </header>
        <div className="flex divide-x-2 divide-line border-t-2 border-line">
          {people.map((person) => (
            <div
              key={person.id}
              className={`flex min-w-0 flex-1 flex-col items-center px-4 pt-3.5 pb-4 ${personStyle[person.id].bg}`}
            >
              <div className="grid size-19.5 place-items-center rounded-full bg-white">
                <Character person={person} className="size-15.5" />
              </div>
              <div>{person.name}</div>
              <div className="font-hand text-[29px] leading-[1.1] whitespace-nowrap">
                {rupiah(totals.byPerson[person.id])}
              </div>
            </div>
          ))}
        </div>
        <div className="px-5 pt-4.5 pb-10">
          <CategoryBars totals={totals} people={people} />
        </div>
      </div>
    </>
  );
}
