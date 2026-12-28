import { AutoRefresh } from "@/components/auto-refresh";
import { LaptopBoard } from "@/components/laptop-board";
import { Nav } from "@/components/nav";
import { PersonColumns } from "@/components/person-columns";
import { StreakBanner } from "@/components/streak-banner";
import { getBoard } from "@/lib/board";
import { shortDate, weekday } from "@/lib/dates";

export default async function TodayPage() {
  const board = await getBoard();
  const { me, partner, people, checkins, columns } = board;
  return (
    <>
      <AutoRefresh />
      <LaptopBoard {...board} />
      <div className="flex min-h-dvh flex-col bg-sun lg:hidden">
        <header className="flex items-baseline justify-between px-5 pt-5.5">
          <h1 className="font-hand text-[34px] leading-none">Today</h1>
          <span>
            {weekday(me.today)}, {shortDate(me.today)}
          </span>
        </header>
        <StreakBanner me={me} partner={partner} people={people} checkins={checkins} />
        <PersonColumns columns={columns} me={me} />
        <Nav me={me} active="today" />
      </div>
    </>
  );
}
