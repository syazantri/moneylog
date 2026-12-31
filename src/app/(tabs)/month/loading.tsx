import { HoppingPair } from "@/components/loading";
import { LaptopSkeleton } from "@/components/skeletons";

export default function MonthLoading() {
  return (
    <>
      <LaptopSkeleton />
      <div className="flex flex-1 flex-col lg:hidden">
        <div className="h-[153px] bg-sun" />
        <div className="flex h-[163px] divide-x-2 divide-line border-t-2 border-line">
          <div className="flex-1 bg-sasa" />
          <div className="flex-1 bg-dova" />
        </div>
        <div className="grid flex-1 place-items-center">
          <HoppingPair />
        </div>
      </div>
    </>
  );
}
