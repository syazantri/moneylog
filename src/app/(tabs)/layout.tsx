import { Suspense } from "react";
import { AutoRefresh } from "@/components/auto-refresh";
import { Nav } from "@/components/nav";
import { getViewerId } from "@/lib/data";

/** Keeps the phone menu in place while the screens above it change. */
export default async function TabsLayout({ children }: { children: React.ReactNode }) {
  const me = await getViewerId();
  return (
    <div className="flex min-h-dvh flex-col lg:block">
      <AutoRefresh />
      {children}
      <Suspense>
        <Nav me={me} />
      </Suspense>
    </div>
  );
}
