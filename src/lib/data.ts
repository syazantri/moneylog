import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ACCESS_COOKIE, PERSON_COOKIE, hasAccess } from "./access";
import { addDays, addMonths, clockIn, zoneLabel } from "./dates";
import { db } from "./db";
import {
  isPersonId,
  type CategoryId,
  type Checkin,
  type Expense,
  type Person,
  type PersonId,
} from "./types";

export async function requireAccess() {
  if (!hasAccess((await cookies()).get(ACCESS_COOKIE)?.value)) redirect("/locked");
}

export const getPeople = cache(async (): Promise<Person[]> => {
  await requireAccess();
  const rows = await db()<{ id: PersonId; name: string; timezone: string }[]>`
    select id, name, timezone from people
    where id in ('sasa', 'dova')
    order by id desc`; // Sasa on the left, Dova on the right
  return rows.map((row) => {
    const { day, time } = clockIn(row.timezone);
    return {
      id: row.id,
      name: row.name,
      timezone: row.timezone,
      zone: zoneLabel(row.timezone),
      today: day,
      yesterday: addDays(day, -1),
      time,
    };
  });
});

/** Who tapped their name on this device, plus their partner. */
export async function getViewer() {
  const people = await getPeople();
  const who = (await cookies()).get(PERSON_COOKIE)?.value;
  const me = people.find((p) => isPersonId(who) && p.id === who);
  if (!me) redirect("/who");
  const partner = people.find((p) => p.id !== me.id);
  if (!partner) throw new Error("The people table needs both sasa and dova.");
  return { me, partner, people };
}

export const getCheckins = cache(async (): Promise<Checkin[]> => {
  await requireAccess();
  return db()<Checkin[]>`
    select person_id as "personId", day::text as day, no_spending as "noSpending"
    from checkins order by day`;
});

const expenseColumns = () => db()`
  id, person_id as "personId", amount::float8 as amount, category, title,
  description, spent_date::text as "spentDate",
  to_char(spent_time, 'HH24:MI') as "spentTime"`;

export async function getExpensesOn(person: PersonId, day: string) {
  await requireAccess();
  return db()<Expense[]>`
    select ${expenseColumns()} from expenses
    where person_id = ${person} and spent_date = ${day}
    order by spent_time nulls last, created_at`;
}

export async function getExpense(id: string): Promise<Expense | undefined> {
  await requireAccess();
  const [row] = await db()<Expense[]>`
    select ${expenseColumns()} from expenses where id::text = ${id}`;
  return row;
}

export async function getAllExpenses() {
  await requireAccess();
  return db()<Expense[]>`
    select ${expenseColumns()} from expenses
    order by spent_date, spent_time nulls last, created_at`;
}

export type MonthTotals = {
  total: number;
  byPerson: Record<PersonId, number>;
  byCategory: { category: CategoryId; total: number; byPerson: Record<PersonId, number> }[];
};

export async function getMonthTotals(month: string): Promise<MonthTotals> {
  await requireAccess();
  const rows = await db()<
    { personId: PersonId; category: CategoryId; total: number }[]
  >`
    select person_id as "personId", category, sum(amount)::float8 as total
    from expenses
    where spent_date >= ${`${month}-01`} and spent_date < ${`${addMonths(month, 1)}-01`}
    group by person_id, category`;

  const result: MonthTotals = { total: 0, byPerson: { sasa: 0, dova: 0 }, byCategory: [] };
  for (const { personId, category, total } of rows) {
    let entry = result.byCategory.find((c) => c.category === category);
    if (!entry) {
      entry = { category, total: 0, byPerson: { sasa: 0, dova: 0 } };
      result.byCategory.push(entry);
    }
    entry.total += total;
    entry.byPerson[personId] += total;
    result.byPerson[personId] += total;
    result.total += total;
  }
  result.byCategory.sort((a, b) => b.total - a.total);
  return result;
}

export type Suggestion = { title: string; category: CategoryId };

/** This person's own recent titles, newest first, with the category last used. */
export async function getSuggestions(person: PersonId): Promise<Suggestion[]> {
  await requireAccess();
  return db()<Suggestion[]>`
    select title, category from (
      select distinct on (lower(title)) title, category, created_at
      from expenses where person_id = ${person}
      order by lower(title), created_at desc
    ) latest
    order by created_at desc limit 60`;
}
