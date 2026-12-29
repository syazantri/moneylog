import type { Metadata } from "next";
import { ExpenseForm } from "@/components/expense-form";
import { getSuggestions, getViewer, getViewerId } from "@/lib/data";
import { isDay } from "@/lib/dates";

export const metadata: Metadata = { title: "Add expense · moneylog" };

export default async function AddPage({ searchParams }: PageProps<"/add">) {
  const id = await getViewerId();
  const [{ me }, suggestions] = await Promise.all([getViewer(), getSuggestions(id)]);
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
      <ExpenseForm
        me={me}
        suggestions={suggestions}
        startDay={startDay}
        backHref={backHref}
      />
    </main>
  );
}
