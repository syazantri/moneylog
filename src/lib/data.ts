import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ACCESS_COOKIE, PERSON_COOKIE, hasAccess } from "./access";
import { addDays, clockIn, monthOf, zoneLabel } from "./dates";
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

type PersonRow = Pick<Person, "id" | "name" | "timezone">;

// Names and time zones hardly ever change, so each server keeps them for a few
// minutes instead of asking the database on every tap.
const PEOPLE_FOR = 10 * 60_000;
const store = globalThis as unknown as { people?: { rows: PersonRow[]; until: number } };

function withClocks(rows: PersonRow[]): Person[] {
  return rows.map((row) => {
    const { day, time } = clockIn(row.timezone);
    return {
      ...row,
      zone: zoneLabel(row.timezone),
      today: day,
      yesterday: addDays(day, -1),
      time,
    };
  });
}

function rememberPeople(rows: PersonRow[]) {
  if (rows.length === 2) store.people = { rows, until: Date.now() + PEOPLE_FOR };
  return withClocks(rows);
}

export const getPeople = cache(async (): Promise<Person[]> => {
  await requireAccess();
  if (store.people && Date.now() < store.people.until) return withClocks(store.people.rows);
  return rememberPeople([
    ...(await db()<PersonRow[]>`
      select id, name, timezone from people
      where id in ('sasa', 'dova')
      order by id desc`), // Sasa on the left, Dova on the right
  ]);
});

/** The name tapped on this device, read from its cookie. */
export async function getViewerId(): Promise<PersonId> {
  await requireAccess();
  const who = (await cookies()).get(PERSON_COOKIE)?.value;
  if (!isPersonId(who)) redirect("/who");
  return who;
}

function pair(people: Person[], id: PersonId) {
  const me = people.find((p) => p.id === id);
  const partner = people.find((p) => p.id !== id);
  if (!me || !partner) throw new Error("The people table needs both sasa and dova.");
  return { me, partner, people };
}

export async function getViewer() {
  const [id, people] = await Promise.all([getViewerId(), getPeople()]);
  return pair(people, id);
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

type MonthRow = { month: string; personId: PersonId; category: CategoryId; total: number };

/**
 * Everything the Today, Calendar and Month screens need, in one trip to the
 * database. The trips are what take time, so this asks for a little too much:
 * nobody's "today" is known until their time zone comes back, but it's always
 * within a day of the date in UTC.
 */
export async function getSnapshot(asked: { day?: string; month?: string }) {
  const id = await getViewerId();
  const utc = clockIn("UTC").day;
  const days = [addDays(utc, -1), utc, addDays(utc, 1)];
  if (asked.day) days.push(asked.day);
  const months = days.map(monthOf);
  if (asked.month) months.push(asked.month);
  const firstDays = [...new Set(months)].map((month) => `${month}-01`);

  const [row] = await db()<
    { people: PersonRow[]; checkins: Checkin[]; expenses: Expense[]; totals: MonthRow[] }[]
  >`
    select
      (select coalesce(json_agg(p order by p.id desc), '[]') from (
        select id, name, timezone from people where id in ('sasa', 'dova')
      ) p) as people,
      (select coalesce(json_agg(c order by c.day), '[]') from (
        select person_id as "personId", day, no_spending as "noSpending" from checkins
      ) c) as checkins,
      (select coalesce(json_agg(e order by e."spentTime" nulls last, e.n), '[]') from (
        select ${expenseColumns()}, row_number() over (order by created_at) as n
        from expenses where spent_date = any(${days}::date[])
      ) e) as expenses,
      (select coalesce(json_agg(t), '[]') from (
        select to_char(spent_date, 'YYYY-MM') as month, person_id as "personId",
          category, sum(amount)::float8 as total
        from expenses
        where date_trunc('month', spent_date::timestamp) = any(${firstDays}::timestamp[])
        group by 1, 2, 3
      ) t) as totals`;

  return { ...row, ...pair(rememberPeople(row.people), id) };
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
