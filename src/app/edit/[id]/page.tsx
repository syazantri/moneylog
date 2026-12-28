import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AutoRefresh } from "@/components/auto-refresh";
import { ExpenseForm } from "@/components/expense-form";
import { getExpense, getSuggestions, getViewer } from "@/lib/data";

export const metadata: Metadata = { title: "Edit expense · moneylog" };

export default async function EditPage({ params }: PageProps<"/edit/[id]">) {
  const { me } = await getViewer();
  const expense = await getExpense((await params).id);
  if (!expense || expense.personId !== me.id) redirect("/");
  return (
    <main>
      <AutoRefresh />
      <ExpenseForm
        me={me}
        suggestions={await getSuggestions(me.id)}
        startDay={expense.spentDate}
        expense={expense}
        backHref={expense.spentDate === me.today ? "/" : `/calendar?day=${expense.spentDate}`}
      />
    </main>
  );
}
