import { describe, expect, it } from "vitest";
import { expensesToCsv } from "@/lib/csv";
import { rupiah } from "@/lib/money";
import { parseExpense } from "@/lib/validate";

const good = {
  amount: 28000,
  category: "snacks",
  title: "  kopi susu ",
  description: " ",
  spentDate: "2026-12-28",
  spentTime: null,
};
const today = "2026-12-28";

describe("parseExpense", () => {
  it("tidies up a good expense", () => {
    expect(parseExpense(good, today)).toEqual({
      ok: true,
      value: { ...good, title: "kopi susu", description: null },
    });
  });

  it.each([
    ["no amount", { amount: 0 }],
    ["half a rupiah", { amount: 1.5 }],
    ["a text amount", { amount: "5000" }],
    ["a huge amount", { amount: 1e12 }],
    ["an unknown category", { category: "shopping" }],
    ["a blank title", { title: "   " }],
    ["a long title", { title: "a".repeat(61) }],
    ["a long note", { description: "a".repeat(501) }],
    ["tomorrow", { spentDate: "2026-12-29" }],
    ["a day that doesn't exist", { spentDate: "2026-02-30" }],
    ["a bad time", { spentTime: "25:00" }],
    ["a missing time", { spentTime: undefined }],
  ])("rejects %s", (_, change) => {
    expect(parseExpense({ ...good, ...change }, today).ok).toBe(false);
  });

  it("survives nonsense", () => {
    expect(parseExpense(null, today).ok).toBe(false);
    expect(parseExpense("hi", today).ok).toBe(false);
  });
});

describe("expensesToCsv", () => {
  it("escapes commas, quotes, new lines and formulas", () => {
    const csv = expensesToCsv(
      [
        {
          id: "1", personId: "sasa", amount: 28000, category: "food",
          title: '=nasi, "enak"', description: "a\nb", spentDate: today, spentTime: null,
        },
      ],
      () => "Sasa",
    );
    expect(csv).toBe(
      "\uFEFFDate,Time,Who,Amount,Category,Title,Description\r\n" +
        `2026-12-28,,Sasa,28000,Food,"'=nasi, ""enak""","a\nb"\r\n`,
    );
  });
});

it("writes rupiah with dots", () => {
  expect(rupiah(999)).toBe("999");
  expect(rupiah(4955000)).toBe("4.955.000");
});
