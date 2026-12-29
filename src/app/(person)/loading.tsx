import { HoppingPair } from "@/components/loading";

export default function PersonLoading() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <div className="animate-appear rounded-[110px] bg-white px-7 pt-9 pb-8">
        <HoppingPair className="size-28" />
      </div>
    </div>
  );
}
