import { describe, expect, it } from "vitest";
import {
  addDays, addMonths, clockIn, daysInMonth, isDay, isMonth, isTime, longDate, monthName, shortDate, weekday, weekdayIndex,
} from "@/lib/dates";

describe("dates", () => {
  it("reads the clock in each time zone", () => {
    const now = new Date("2026-12-28T15:30:00Z");
    expect(clockIn("Asia/Jakarta", now)).toEqual({ day: "2026-12-28", time: "22:30" });
    expect(clockIn("Asia/Jayapura", now)).toEqual({ day: "2026-12-29", time: "00:30" });
  });

  it("moves across months and years", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2028-03-01", -1)).toBe("2028-02-29");
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(daysInMonth("2026-02")).toHaveLength(28);
  });

  it("rejects days, months and times that don't exist", () => {
    expect(isDay("2026-02-30")).toBe(false);
    expect(isDay("nope")).toBe(false);
    expect(isDay(["2026-02-03"])).toBe(false);
    expect(isMonth("2026-13")).toBe(false);
    expect(isTime("24:00")).toBe(false);
    expect(isTime("23:59")).toBe(true);
  });

  it("writes days the way the design does", () => {
    expect(weekday("2026-12-28")).toBe("Monday");
    expect(weekdayIndex("2026-12-27")).toBe(6);
    expect(shortDate("2026-09-01")).toBe("1 Sep");
    expect(longDate("2026-12-28")).toBe("28 December");
    expect(monthName("2025-12", "2026")).toBe("December 2025");
  });
});
