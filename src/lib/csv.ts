import { categoryName, type Expense } from "./types";

function cell(value: string | number | null) {
  if (typeof value === "number") return String(value);
  let text = value ?? "";
  // Stops spreadsheet apps from running a title like "=1+1" as a formula.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function expensesToCsv(expenses: Expense[], nameOf: (id: string) => string) {
  const rows = expenses.map((e) => [
    e.spentDate,
    e.spentTime,
    nameOf(e.personId),
    e.amount,
    categoryName(e.category),
    e.title,
    e.description,
  ]);
  const header = ["Date", "Time", "Who", "Amount", "Category", "Title", "Description"];
  // The first character tells Excel the file is UTF-8, so emoji survive.
  return "\uFEFF" + [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}
