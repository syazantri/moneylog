import { isDay, isTime } from "./dates";
import { CATEGORIES, type CategoryId } from "./types";

export const MAX_AMOUNT = 999_999_999;
export const MAX_TITLE = 60;
export const MAX_DESCRIPTION = 500;

export type ExpenseInput = {
  amount: number;
  category: CategoryId;
  title: string;
  description: string | null;
  spentDate: string;
  /** null means "now" for today, and "no time" for any other day. */
  spentTime: string | null;
};

type Result = { ok: true; value: ExpenseInput } | { ok: false; error: string };

const fail = (error: string): Result => ({ ok: false, error });

/** Checks what the browser sent. `today` is the day on that person's clock. */
export function parseExpense(input: unknown, today: string): Result {
  const raw = (input ?? {}) as Record<string, unknown>;

  const amount = raw.amount;
  if (typeof amount !== "number" || !Number.isInteger(amount) || amount <= 0)
    return fail("How much was it?");
  if (amount > MAX_AMOUNT) return fail("That amount is too big.");

  const category = CATEGORIES.find((c) => c.id === raw.category)?.id;
  if (!category) return fail("Pick a category.");

  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  if (!title) return fail("Give it a title.");
  if ([...title].length > MAX_TITLE)
    return fail(`Keep the title under ${MAX_TITLE} letters.`);

  const description =
    typeof raw.description === "string" ? raw.description.trim() : "";
  if ([...description].length > MAX_DESCRIPTION)
    return fail(`Keep the note under ${MAX_DESCRIPTION} letters.`);

  if (!isDay(raw.spentDate) || raw.spentDate < "2000-01-01")
    return fail("Pick a day.");
  if (raw.spentDate > today) return fail("That day hasn't happened yet.");

  if (raw.spentTime !== null && !isTime(raw.spentTime))
    return fail("That time doesn't look right.");

  return {
    ok: true,
    value: {
      amount,
      category,
      title,
      description: description || null,
      spentDate: raw.spentDate,
      spentTime: raw.spentTime,
    },
  };
}
