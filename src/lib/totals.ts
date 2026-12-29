import type { CategoryId, PersonId } from "./types";

export type MonthTotals = {
  total: number;
  byPerson: Record<PersonId, number>;
  byCategory: { category: CategoryId; total: number; byPerson: Record<PersonId, number> }[];
};

/** Adds up one month, with the biggest category first. */
export function addUp(
  rows: { personId: PersonId; category: CategoryId; total: number }[],
): MonthTotals {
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
