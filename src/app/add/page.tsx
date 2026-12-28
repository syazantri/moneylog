import type { Metadata } from "next";
import { AutoRefresh } from "@/components/auto-refresh";
import { ExpenseForm } from "@/components/expense-form";
import { getSuggestions, getViewer } from "@/lib/data";
import { isDay } from "@/lib/dates";

export const metadata: Metadata = { title: "Add expense · moneylog" };

export default async function AddPage({ searchParams }: PageProps<"/add">) {
  const { me } = await getViewer();
  const { day } = await searchParams;
  const startDay = isDay(day) && day < me.today ? day : me.today;
  const backHref =
    startDay === me.today
      ? "/"
      : startDay === me.yesterday
        ? "/yesterday"
        : `/calendar?day=${startDay}`;
  return (
    <main>
      <AutoRefresh />
      <ExpenseForm
        me={me}
        suggestions={await getSuggestions(me.id)}
        startDay={startDay}
        backHref={backHref}
      />
    </main>
  );
}
