import { LaptopBoard } from "@/components/laptop-board";
import { PersonColumns } from "@/components/person-columns";
import { StreakBanner } from "@/components/streak-banner";
import { getBoard } from "@/lib/board";
import { shortDate, weekday } from "@/lib/dates";

export default async function TodayPage() {
  const board = await getBoard();
  const { me, partner, people, checkins, columns } = board;
  return (
    <>
      <LaptopBoard {...board} />
      <div className="flex flex-1 flex-col bg-sun lg:hidden">
        <header className="flex items-baseline justify-between px-5 pt-5.5">
          <h1 className="font-hand text-[34px] leading-none">Today</h1>
          <span>
            {weekday(me.today)}, {shortDate(me.today)}
          </span>
        </header>
        <StreakBanner me={me} partner={partner} people={people} checkins={checkins} />
        <PersonColumns columns={columns} me={me} />
      </div>
    </>
  );
}
