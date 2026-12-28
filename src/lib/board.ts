import "server-only";
import { getSnapshot } from "./data";
import { isDay, isMonth, monthOf } from "./dates";
import { addUp } from "./totals";

/**
 * Everything the Today, Calendar and Month screens show. With no day given, each
 * person's column shows today on their own clock.
 */
export async function getBoard(asked: { day?: unknown; month?: unknown } = {}) {
  const { me, partner, people, checkins, expenses, totals } = await getSnapshot({
    day: isDay(asked.day) ? asked.day : undefined,
    month: isMonth(asked.month) ? asked.month : undefined,
  });
  const day = isDay(asked.day) && asked.day <= me.today ? asked.day : me.today;
  const month =
    isMonth(asked.month) && asked.month <= monthOf(me.today) ? asked.month : monthOf(day);

  return {
    me,
    partner,
    people,
    checkins,
    day,
    month,
    totals: addUp(totals.filter((t) => t.month === month)),
    columns: people.map((person) => {
      const theirDay = day === me.today ? person.today : day;
      return {
        person,
        day: theirDay,
        expenses: expenses.filter((e) => e.personId === person.id && e.spentDate === theirDay),
      };
    }),
  };
}
