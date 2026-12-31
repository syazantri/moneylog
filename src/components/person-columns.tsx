import { shortWeekday } from "@/lib/dates";
import { rupiah } from "@/lib/money";
import type { Expense, Person } from "@/lib/types";
import { ExpenseList } from "./expense-list";
import { personStyle } from "./person-style";

export type DayColumn = { person: Person; day: string; expenses: Expense[] };

/** Sasa's day and Dova's day, side by side. */
export function PersonColumns({ columns, me }: { columns: DayColumn[]; me: Person }) {
  const daysDiffer = columns.some((c) => c.day !== columns[0].day);
  return (
    <div className="flex flex-1 divide-x-2 divide-line border-t-2 border-line lg:border-t-0">
      {columns.map(({ person, day, expenses }) => {
        const total = expenses.reduce((sum, e) => sum + e.amount, 0);
        return (
          <section
            key={person.id}
            className={`flex min-w-0 flex-1 basis-0 flex-col gap-2 py-4 first:pr-2.5 first:pl-4 last:pr-4 last:pl-2.5 lg:pt-6 lg:pb-7 lg:first:pr-5 lg:first:pl-8 lg:last:pr-8 lg:last:pl-5 ${personStyle[person.id].bg}`}
          >
            <div className="flex items-baseline justify-between gap-1">
              <h2 className="font-hand text-2xl leading-none">{person.name}</h2>
              {day === person.today && (
                <span className="text-[15px] whitespace-nowrap">
                  {/* From 22.00 WIB it's already tomorrow in WIT. */}
                  {daysDiffer && `${shortWeekday(day)} `}
                  {person.time} {person.zone}
                </span>
              )}
            </div>
            <div className="mb-1 font-hand text-[31px] leading-none max-[370px]:text-[26px]">
              Rp {rupiah(total)}
            </div>
            <ExpenseList expenses={expenses} person={person} mine={person.id === me.id} />
          </section>
        );
      })}
    </div>
  );
}
