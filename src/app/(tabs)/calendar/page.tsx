import type { Metadata } from "next";
import Link from "next/link";
import { CalendarGrid } from "@/components/calendar-grid";
import { LaptopBoard } from "@/components/laptop-board";
import { MonthSwitcher } from "@/components/month-switcher";
import { PersonColumns } from "@/components/person-columns";
import { getBoard } from "@/lib/board";
import { longDate, weekday } from "@/lib/dates";

export const metadata: Metadata = { title: "Calendar · moneylog" };

export default async function CalendarPage({ searchParams }: PageProps<"/calendar">) {
  const board = await getBoard(await searchParams);
  const { me, people, checkins, columns, day, month } = board;
  return (
    <>
      <LaptopBoard {...board} />
      <div className="flex flex-1 flex-col lg:hidden">
        <div className="flex flex-col gap-2 px-3 pt-4 pb-3">
          <MonthSwitcher
            month={month}
            today={me.today}
            hrefFor={(m) => `/calendar?day=${day}&month=${m}`}
          />
          <CalendarGrid month={month} selected={day} me={me} people={people} checkins={checkins} />
        </div>
        <div className="flex items-center justify-between border-t-2 border-line bg-sun pr-3 pl-5">
          <h2 className="py-2.5 font-hand text-[25px]">
            {weekday(day)}, {longDate(day)}
          </h2>
          {day !== me.today && (
            <Link
              href={`/add?day=${day}`}
              className="flex h-11 items-center px-2 text-base font-extrabold underline underline-offset-4"
            >
              Add
            </Link>
          )}
        </div>
        <PersonColumns columns={columns} me={me} />
      </div>
    </>
  );
}
