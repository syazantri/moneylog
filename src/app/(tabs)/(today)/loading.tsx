import { HoppingPair } from "@/components/loading";
import { ColumnsSkeleton, LaptopSkeleton } from "@/components/skeletons";

export default function TodayLoading() {
  return (
    <>
      <LaptopSkeleton />
      <div className="flex flex-1 flex-col bg-sun lg:hidden">
        <h1 className="h-14 px-5 pt-5.5 font-hand text-[34px] leading-none">Today</h1>
        <div className="grid h-[187px] place-items-center">
          <HoppingPair className="size-19" />
        </div>
        <ColumnsSkeleton />
      </div>
    </>
  );
}
