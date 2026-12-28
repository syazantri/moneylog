import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ExpenseForm } from "@/components/expense-form";
import { getExpense, getSuggestions, getViewer, getViewerId } from "@/lib/data";

export const metadata: Metadata = { title: "Edit expense · moneylog" };

export default async function EditPage({ params }: PageProps<"/edit/[id]">) {
  const id = await getViewerId();
  const [{ me }, expense, suggestions] = await Promise.all([
    getViewer(),
    getExpense((await params).id),
    getSuggestions(id),
  ]);
  if (!expense || expense.personId !== me.id) redirect("/");
  return (
    <main>
      <ExpenseForm
        me={me}
        suggestions={suggestions}
        startDay={expense.spentDate}
        expense={expense}
        backHref={expense.spentDate === me.today ? "/" : `/calendar?day=${expense.spentDate}`}
      />
    </main>
  );
}
