import "server-only";
import { getCheckins, getExpensesOn, getMonthTotals, getViewer } from "./data";
import { isDay, isMonth, monthOf } from "./dates";

/**
 * Everything the Today, Calendar and Month screens show. With no day given, each
 * person's column shows today on their own clock.
 */
export async function getBoard(asked: { day?: unknown; month?: unknown } = {}) {
  const { me, partner, people } = await getViewer();
  const day = isDay(asked.day) && asked.day <= me.today ? asked.day : me.today;
  const month =
    isMonth(asked.month) && asked.month <= monthOf(me.today) ? asked.month : monthOf(day);

  const [checkins, totals, ...columns] = await Promise.all([
    getCheckins(),
    getMonthTotals(month),
    ...people.map(async (person) => {
      const theirDay = day === me.today ? person.today : day;
      return { person, day: theirDay, expenses: await getExpensesOn(person.id, theirDay) };
    }),
  ]);
  return { me, partner, people, checkins, totals, columns, day, month };
}
