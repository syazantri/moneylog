import { rupiah } from "@/lib/money";
import type { MonthTotals } from "@/lib/totals";
import { categoryName, type Person } from "@/lib/types";
import { Icon } from "./icons";
import { personStyle } from "./person-style";

export function CategoryBars({ totals, people }: { totals: MonthTotals; people: Person[] }) {
  if (totals.total === 0)
    return <p className="py-6 text-center text-muted">Nothing spent this month yet.</p>;
  const biggest = totals.byCategory[0].total;
  return (
    <ul className="flex flex-col gap-3">
      {totals.byCategory.map(({ category, total, byPerson }) => (
        <li key={category}>
          <div className="flex items-center gap-2 font-extrabold">
            <Icon name={category} className="size-5.5" />
            <span>{categoryName(category)}</span>
            <span className="ml-auto">{rupiah(total)}</span>
          </div>
          <div className="mt-1.5 flex h-5 gap-[3px]">
            {people
              .filter((p) => byPerson[p.id] > 0)
              .map((p) => (
                <span
                  key={p.id}
                  title={`${p.name}: ${rupiah(byPerson[p.id])}`}
                  style={{ width: `${(byPerson[p.id] / biggest) * 100}%` }}
                  className={`min-w-2.5 rounded-[3px] border-2 border-line first:rounded-l-[10px] last:rounded-r-[10px] ${personStyle[p.id].bar}`}
                >
                  <span className="sr-only">
                    {p.name} {rupiah(byPerson[p.id])}
                  </span>
                </span>
              ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
