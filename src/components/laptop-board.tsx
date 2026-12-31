import Link from "next/link";
import { longDate, monthOf, weekday } from "@/lib/dates";
import { rupiah } from "@/lib/money";
import type { MonthTotals } from "@/lib/totals";
import type { Checkin, Person } from "@/lib/types";
import { CalendarGrid } from "./calendar-grid";
import { CategoryBars } from "./category-bars";
import { DownloadButton } from "./download-button";
import { Icon } from "./icons";
import { MonthSwitcher } from "./month-switcher";
import { PersonColumns, type DayColumn } from "./person-columns";
import { StreakBanner } from "./streak-banner";

/** Everything on one page. Today, Calendar and Month all show this on a laptop. */
export function LaptopBoard({
  me,
  partner,
  people,
  checkins,
  columns,
  day,
  month,
  totals,
}: {
  me: Person;
  partner: Person;
  people: Person[];
  checkins: Checkin[];
  columns: DayColumn[];
  day: string;
  month: string;
  totals: MonthTotals;
}) {
  const isToday = day === me.today;
  const thisMonth = month === monthOf(me.today);
  return (
    <div className="hidden min-h-dvh flex-col lg:flex">
      <header className="flex items-center justify-between gap-7 border-b-2 border-line bg-sun px-8 pt-5 pb-4.5">
        <div className="min-w-50">
          <h1 className="font-hand text-[40px] leading-none">
            {isToday ? "Today" : weekday(day)}
          </h1>
          <div className="mt-1">
            {isToday ? `${weekday(day)}, ${longDate(day)}` : longDate(day)}
          </div>
          {!isToday && (
            <Link href="/" className="mt-1 inline-block underline underline-offset-4">
              Back to today
            </Link>
          )}
        </div>
        <StreakBanner me={me} partner={partner} people={people} checkins={checkins} wide />
        <Link
          href={isToday ? "/add" : `/add?day=${day}`}
          prefetch
          className="flex min-h-14.5 items-center gap-2 rounded-full bg-ink px-6.5 text-[19px] font-extrabold text-white"
        >
          <Icon name="plus" className="size-6.5" />
          Add expense
        </Link>
      </header>
      <main className="flex flex-1">
        <div className="flex min-w-0 flex-1">
          <PersonColumns columns={columns} me={me} />
        </div>
        <aside className="flex w-100 flex-none flex-col border-l-2 border-line gap-2.5 px-7 pt-4.5 pb-6">
          <MonthSwitcher
            month={month}
            today={me.today}
            heading="h2"
            hrefFor={(m) => `/calendar?day=${day}&month=${m}`}
          />
          <CalendarGrid
            month={month}
            selected={day}
            me={me}
            people={people}
            checkins={checkins}
          />
          <div className="mt-2 flex items-baseline justify-between font-hand text-[26px] leading-tight">
            <h2>{thisMonth ? "This month" : "That month"}</h2>
            <span>Rp {rupiah(totals.total)}</span>
          </div>
          <CategoryBars totals={totals} people={people} />
          <div className="mt-auto flex items-center justify-between pt-4 text-muted">
            <p className="text-[15px]">
              You&apos;re {me.name}.{" "}
              <Link href="/who" className="inline-flex min-h-11 items-center underline underline-offset-4">
                Not you?
              </Link>
            </p>
            <DownloadButton className="-mr-2.5" />
          </div>
        </aside>
      </main>
    </div>
  );
}
