import Link from "next/link";
import type { ReactNode } from "react";
import type { Person } from "@/lib/types";
import { Character } from "./character";
import { Icon } from "./icons";

type Tab = "today" | "calendar" | "month";

export function Nav({ me, active, addHref = "/add" }: { me: Person; active: Tab; addHref?: string }) {
  const item = (tab: Tab | null, href: string, icon: ReactNode, label: string) => (
    <Link
      href={href}
      aria-current={tab === active ? "page" : undefined}
      className="group flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-sm font-extrabold text-muted aria-[current=page]:text-ink"
    >
      <span className="grid h-8 w-full max-w-14 place-items-center rounded-full group-aria-[current=page]:bg-sun">
        {icon}
      </span>
      {label}
    </Link>
  );
  return (
    <nav className="sticky bottom-0 z-10 mt-auto flex flex-none items-center bg-white px-3.5 pt-1.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
      {item("today", "/", <Icon name="home" />, "Today")}
      {item("calendar", "/calendar", <Icon name="calendar" />, "Calendar")}
      <Link
        href={addHref}
        aria-label="Add expense"
        className="mx-2 -mt-8.5 grid size-16.5 flex-none place-items-center rounded-full bg-berry text-white"
      >
        <Icon name="plus" className="size-8" />
      </Link>
      {item("month", "/month", <Icon name="month" />, "Month")}
      {item(null, "/who", <Character person={me} className="size-7.5" />, me.name)}
    </nav>
  );
}
