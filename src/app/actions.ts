"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { RedirectType, redirect } from "next/navigation";
import {
  ACCESS_COOKIE,
  PERSON_COOKIE,
  accessToken,
  cookieOptions,
  isLinkCode,
} from "@/lib/access";
import { getViewer, requireAccess } from "@/lib/data";
import { db, type Tx } from "@/lib/db";
import { isPersonId, type Person } from "@/lib/types";
import { parseExpense, type ExpenseInput } from "@/lib/validate";

/** Actions that work send you to the next screen, so only problems come back. */
export type Problem = { error: string };

const NOT_YOURS = "You can only change your own expenses.";

/**
 * Keeps a day's check-in in step with its expenses. Only today and yesterday can
 * change; older check-ins are history, so they can't revive or break a streak.
 */
async function syncCheckin(tx: Tx, me: Person, day: string) {
  if (day !== me.today && day !== me.yesterday) return;
  const [{ spent }] = await tx<{ spent: boolean }[]>`
    select exists (
      select 1 from expenses where person_id = ${me.id} and spent_date = ${day}
    ) as spent`;
  if (spent) {
    await tx`
      insert into checkins (person_id, day) values (${me.id}, ${day})
      on conflict (person_id, day) do update set no_spending = false`;
  } else {
    await tx`
      delete from checkins
      where person_id = ${me.id} and day = ${day} and not no_spending`;
  }
}

const timeToSave = (me: Person, input: ExpenseInput) =>
  input.spentTime ?? (input.spentDate === me.today ? me.time : null);

const dayPage = (me: Person, day: string) =>
  day === me.today ? "/" : `/calendar?day=${day}`;

export async function addExpense(raw: unknown): Promise<Problem | void> {
  const { me } = await getViewer();
  const parsed = parseExpense(raw, me.today);
  if (!parsed.ok) return { error: parsed.error };
  const input = parsed.value;

  // One statement, so saving takes a single trip and can't be left half done.
  await db()`
    with saved as (
      insert into expenses
        (person_id, amount, category, title, description, spent_date, spent_time)
      values
        (${me.id}, ${input.amount}, ${input.category}, ${input.title},
         ${input.description}, ${input.spentDate}, ${timeToSave(me, input)})
      returning person_id, spent_date
    )
    insert into checkins (person_id, day)
    select person_id, spent_date from saved
    where spent_date in (${me.today}, ${me.yesterday})
    on conflict (person_id, day) do update set no_spending = false`;

  revalidatePath("/", "layout");
  redirect(
    input.spentDate === me.yesterday ? "/yesterday" : dayPage(me, input.spentDate),
    RedirectType.replace,
  );
}

export async function updateExpense(id: string, raw: unknown): Promise<Problem | void> {
  const { me } = await getViewer();
  const parsed = parseExpense(raw, me.today);
  if (!parsed.ok) return { error: parsed.error };
  const input = parsed.value;

  const saved = await db().begin(async (tx) => {
    const [before] = await tx<{ day: string }[]>`
      select spent_date::text as day from expenses
      where id::text = ${String(id)} and person_id = ${me.id} for update`;
    if (!before) return false;
    await tx`
      update expenses set
        amount = ${input.amount}, category = ${input.category}, title = ${input.title},
        description = ${input.description}, spent_date = ${input.spentDate},
        spent_time = ${timeToSave(me, input)}, updated_at = now()
      where id::text = ${String(id)} and person_id = ${me.id}`;
    await syncCheckin(tx, me, before.day);
    await syncCheckin(tx, me, input.spentDate);
    return true;
  });
  if (!saved) return { error: NOT_YOURS };

  revalidatePath("/", "layout");
  redirect(dayPage(me, input.spentDate), RedirectType.replace);
}

export async function deleteExpense(id: string, leave: boolean): Promise<Problem | void> {
  const { me } = await getViewer();
  const day = await db().begin(async (tx) => {
    const [gone] = await tx<{ day: string }[]>`
      delete from expenses
      where id::text = ${String(id)} and person_id = ${me.id}
      returning spent_date::text as day`;
    if (gone) await syncCheckin(tx, me, gone.day);
    return gone?.day;
  });
  if (!day) return { error: NOT_YOURS };

  revalidatePath("/", "layout");
  if (leave) redirect(dayPage(me, day), RedirectType.replace);
}

/** `day` is the one shown on screen, in case midnight passed in between. */
export async function markNoSpending(day: string) {
  const { me } = await getViewer();
  if (day === me.yesterday) {
    await db()`
      insert into checkins (person_id, day, no_spending)
      values (${me.id}, ${day}, true)
      on conflict (person_id, day) do nothing`;
  }
  revalidatePath("/", "layout");
}

export async function undoNoSpending(day: string) {
  const { me } = await getViewer();
  if (day === me.yesterday) {
    await db()`
      delete from checkins
      where person_id = ${me.id} and day = ${day} and no_spending`;
  }
  revalidatePath("/", "layout");
}

/** The form on the locked screen. The right code lets this device in. */
export async function unlock(_: { error: string }, form: FormData) {
  const code = form.get("code");
  if (typeof code !== "string" || !isLinkCode(code.trim()))
    return { error: "That's not the code." };
  (await cookies()).set(ACCESS_COOKIE, accessToken(), cookieOptions);
  redirect("/");
}

export async function choosePerson(form: FormData) {
  await requireAccess();
  const who = form.get("who");
  if (!isPersonId(who)) return;
  (await cookies()).set(PERSON_COOKIE, who, cookieOptions);
  redirect("/");
}
