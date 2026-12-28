import { describe, expect, it } from "vitest";
import { addDays } from "@/lib/dates";
import { computeStreak } from "@/lib/streak";
import type { PersonId } from "@/lib/types";

const people = (sasa: string, dova = sasa) => [
  { id: "sasa" as const, yesterday: sasa },
  { id: "dova" as const, yesterday: dova },
];
const checkin = (personId: PersonId, day: string) => ({ personId, day });
const both = (from: string, to: string, except: string[] = []) => {
  const list = [];
  for (let d = from; d <= to; d = addDays(d, 1))
    if (!except.includes(d)) list.push(checkin("sasa", d), checkin("dova", d));
  return list;
};

describe("computeStreak", () => {
  it("starts at zero", () => {
    expect(computeStreak(people("2026-12-10"), [])).toEqual({ count: 0, oops: {} });
  });

  it("counts days both filled in, and leaves today out", () => {
    expect(computeStreak(people("2026-12-10"), both("2026-12-01", "2026-12-11")).count).toBe(10);
  });

  it("waits while yesterday can still be filled in", () => {
    const list = [...both("2026-12-01", "2026-12-09"), checkin("sasa", "2026-12-10")];
    expect(computeStreak(people("2026-12-10"), list)).toEqual({ count: 9, oops: {} });
  });

  it("forgives the first miss each month without growing", () => {
    const list = both("2026-12-01", "2026-12-10", ["2026-12-05"]);
    expect(computeStreak(people("2026-12-10"), list)).toEqual({
      count: 9,
      oops: { "2026-12": "2026-12-05" },
    });
  });

  it("shares one oops between both people, then resets", () => {
    const list = [
      ...both("2026-12-01", "2026-12-10", ["2026-12-05", "2026-12-08"]),
      checkin("sasa", "2026-12-05"), // Dova missed the 5th
      checkin("dova", "2026-12-08"), // Sasa missed the 8th
    ];
    expect(computeStreak(people("2026-12-10"), list).count).toBe(2);
  });

  it("matches the mockup: the 5th forgiven, the 14th resets, 12 days by the 27th", () => {
    const list = [
      ...both("2026-12-01", "2026-12-26", ["2026-12-05", "2026-12-14"]),
      checkin("sasa", "2026-12-27"),
      ...both("2026-12-28", "2026-12-28"),
    ];
    expect(computeStreak(people("2026-12-27"), list).count).toBe(12);
  });

  it("gives a new oops each month", () => {
    const list = both("2026-11-28", "2026-12-03", ["2026-11-30", "2026-12-01"]);
    expect(computeStreak(people("2026-12-03"), list).count).toBe(4);
  });

  it("doesn't use up an oops when there's no streak to save", () => {
    const list = [checkin("sasa", "2026-12-01"), ...both("2026-12-02", "2026-12-06", ["2026-12-04"])];
    expect(computeStreak(people("2026-12-06"), list)).toEqual({
      count: 4,
      oops: { "2026-12": "2026-12-04" },
    });
  });

  describe("between 22.00 and midnight WIB, when it's already tomorrow in WIT", () => {
    const evening = people("2026-12-09", "2026-12-10");

    it("doesn't count or judge the day Sasa is still living", () => {
      const list = [...both("2026-12-01", "2026-12-09"), checkin("dova", "2026-12-10")];
      expect(computeStreak(evening, list)).toEqual({ count: 9, oops: {} });
    });

    it("treats Dova's day before yesterday as missed, even if Sasa could still fill it in", () => {
      const list = both("2026-12-01", "2026-12-08");
      expect(computeStreak(evening, list)).toEqual({
        count: 8,
        oops: { "2026-12": "2026-12-09" },
      });
    });
  });
});
