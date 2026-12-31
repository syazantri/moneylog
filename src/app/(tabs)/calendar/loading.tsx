import { HoppingPair } from "@/components/loading";
import { ColumnsSkeleton, LaptopSkeleton } from "@/components/skeletons";

export default function CalendarLoading() {
  return (
    <>
      <LaptopSkeleton />
      <div className="flex flex-1 flex-col lg:hidden">
        <div className="grid h-[388px] place-items-center">
          <HoppingPair />
        </div>
        <div className="h-[53px] border-t-2 border-line bg-sun" />
        <ColumnsSkeleton />
      </div>
    </>
  );
}
