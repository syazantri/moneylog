export type PersonId = "sasa" | "dova";

/** For screens that show before the database has answered. */
export const PERSON_NAMES: Record<PersonId, string> = { sasa: "Sasa", dova: "Dova" };

export type Person = {
  id: PersonId;
  name: string;
  timezone: string;
  /** "WIB" or "WIT" */
  zone: string;
  today: string;
  yesterday: string;
  time: string;
};

export type Expense = {
  id: string;
  personId: PersonId;
  amount: number;
  category: CategoryId;
  title: string;
  description: string | null;
  spentDate: string;
  spentTime: string | null;
};

export type Checkin = { personId: PersonId; day: string; noSpending: boolean };

export const CATEGORIES = [
  { id: "food", name: "Food" },
  { id: "snacks", name: "Snacks" },
  { id: "transport", name: "Transport" },
  { id: "groceries", name: "Groceries" },
  { id: "bills", name: "Bills" },
  { id: "health", name: "Health" },
  { id: "lifestyle", name: "Lifestyle" },
  { id: "other", name: "Other" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export const categoryName = (id: CategoryId) =>
  CATEGORIES.find((c) => c.id === id)!.name;

export const isPersonId = (value: unknown): value is PersonId =>
  value === "sasa" || value === "dova";
