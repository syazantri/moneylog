import { HoppingPair } from "./loading";

const block = "animate-appear rounded-[20px] bg-white/60";

/** Sasa's and Dova's columns before their expenses arrive. */
export function ColumnsSkeleton() {
  return (
    <div className="flex flex-1 divide-x-2 divide-line border-t-2 border-line lg:border-t-0">
      {["bg-sasa", "bg-dova"].map((bg) => (
        <div
          key={bg}
          className={`flex flex-1 basis-0 flex-col gap-2 px-4 pt-4 lg:px-8 lg:pt-6 ${bg}`}
        >
          <div className={`${block} h-6 w-16`} />
          <div className={`${block} mb-1 h-8 w-32 max-w-full`} />
          <div className={`${block} h-24`} />
          <div className={`${block} h-24`} />
        </div>
      ))}
    </div>
  );
}

/** What a laptop shows while Today, Calendar or Month loads. */
export function LaptopSkeleton() {
  return (
    <div className="hidden min-h-dvh flex-col lg:flex">
      <div className="grid h-[169px] place-items-center border-b-2 border-line bg-sun">
        <HoppingPair />
      </div>
      <div className="flex flex-1">
        <ColumnsSkeleton />
        <div className="w-100 flex-none border-l-2 border-line" />
      </div>
    </div>
  );
}
