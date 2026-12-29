import Link from "next/link";
import { addMonths, monthName, monthOf } from "@/lib/dates";
import { Icon } from "./icons";
import { TapGlow } from "./loading";

export function MonthSwitcher({
  month,
  today,
  hrefFor,
  heading: Heading = "h1",
}: {
  month: string;
  today: string;
  hrefFor: (month: string) => string;
  heading?: "h1" | "h2";
}) {
  const arrow = "relative isolate grid size-11 place-items-center";
  return (
    <div className="flex items-center justify-between">
      <Link href={hrefFor(addMonths(month, -1))} aria-label="Previous month" className={arrow}>
        <TapGlow className="rounded-full" />
        <Icon name="back" className="size-6.5" />
      </Link>
      <Heading className="font-hand text-[34px] leading-none lg:text-[30px]">
        {monthName(month, today.slice(0, 4))}
      </Heading>
      {month < monthOf(today) ? (
        <Link href={hrefFor(addMonths(month, 1))} aria-label="Next month" className={arrow}>
          <TapGlow className="rounded-full" />
          <Icon name="next" className="size-6.5" />
        </Link>
      ) : (
        <span className={`${arrow} opacity-25`}>
          <Icon name="next" className="size-6.5" />
        </span>
      )}
    </div>
  );
}
