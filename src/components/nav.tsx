"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { PERSON_NAMES, type PersonId } from "@/lib/types";
import { Character } from "./character";
import { Icon } from "./icons";

/**
 * The tabs and the add screen load ahead of the tap, so they open at once. The
 * refresh every minute, and any save, loads them again.
 */
export function Nav({ me }: { me: PersonId }) {
  const path = usePathname();
  const day = useSearchParams().get("day");
  const addHref = path === "/calendar" && day ? `/add?day=${encodeURIComponent(day)}` : "/add";
  const name = PERSON_NAMES[me];

  const item = (href: string, icon: ReactNode, label: string) => (
    <Link
      href={href}
      prefetch={href === "/who" ? null : true}
      aria-current={path === href ? "page" : undefined}
      className="group flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-sm font-extrabold text-muted aria-[current=page]:text-ink"
    >
      <span className="grid h-8 w-full max-w-14 place-items-center rounded-full group-aria-[current=page]:bg-sun">
        {icon}
      </span>
      {label}
    </Link>
  );
  return (
    <nav
      // Month is white above the menu, so the line only shows on the other tabs.
      className={`sticky bottom-0 z-10 flex flex-none items-center border-t-2 bg-white px-3.5 pt-1.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] lg:hidden ${path === "/month" ? "border-white" : "border-line"}`}
    >
      {item("/", <Icon name="home" />, "Today")}
      {item("/calendar", <Icon name="calendar" />, "Calendar")}
      <Link
        href={addHref}
        prefetch
        aria-label="Add expense"
        className="mx-2 -mt-8.5 grid size-16.5 flex-none place-items-center rounded-full bg-berry text-white"
      >
        <Icon name="plus" className="size-8" />
      </Link>
      {item("/month", <Icon name="month" />, "Month")}
      {item("/who", <Character person={{ id: me, name }} small className="size-7.5" />, name)}
    </nav>
  );
}
