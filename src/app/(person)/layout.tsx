import { AutoRefresh } from "@/components/auto-refresh";
import { personStyle } from "@/components/person-style";
import { getViewerId } from "@/lib/data";

/** Screens in the colour of whoever is using this device. */
export default async function PersonLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`min-h-dvh ${personStyle[await getViewerId()].bg}`}>
      <AutoRefresh />
      {children}
    </div>
  );
}
