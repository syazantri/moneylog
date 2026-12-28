import type { PersonId } from "@/lib/types";

// Written out in full because Tailwind only finds complete class names.
export const personStyle: Record<
  PersonId,
  { bg: string; bar: string; dot: string; fill: string }
> = {
  sasa: { bg: "bg-sasa", bar: "bg-sasa-bar", dot: "bg-sasa-dot", fill: "fill-sasa" },
  dova: { bg: "bg-dova", bar: "bg-dova-bar", dot: "bg-dova-dot", fill: "fill-dova" },
};
