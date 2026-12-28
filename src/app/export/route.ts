import type { NextRequest } from "next/server";
import { expensesToCsv } from "@/lib/csv";
import { getAllExpenses, getCheckins, getPeople } from "@/lib/data";

export async function GET(request: NextRequest) {
  const people = await getPeople();
  const [expenses, checkins] = await Promise.all([getAllExpenses(), getCheckins()]);
  const today = people[0].today;
  const headers = (type: string, extension: string) => ({
    "Content-Type": `${type}; charset=utf-8`,
    "Content-Disposition": `attachment; filename="moneylog-${today}.${extension}"`,
    "Cache-Control": "no-store",
  });

  if (request.nextUrl.searchParams.get("format") === "json")
    return new Response(
      JSON.stringify(
        {
          people: people.map(({ id, name, timezone }) => ({ id, name, timezone })),
          expenses,
          checkins,
        },
        null,
        2,
      ),
      { headers: headers("application/json", "json") },
    );

  const nameOf = (id: string) => people.find((p) => p.id === id)?.name ?? id;
  return new Response(expensesToCsv(expenses, nameOf), { headers: headers("text/csv", "csv") });
}
