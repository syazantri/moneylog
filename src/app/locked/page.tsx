import { Character } from "@/components/character";
import { UnlockForm } from "@/components/unlock-form";

export default function LockedPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-sun px-6 text-center">
      <div className="flex rounded-[110px] bg-white px-5.5 pt-6.5 pb-8.5">
        <Character person={{ id: "sasa", name: "Sasa" }} asleep className="size-30" />
        <Character person={{ id: "dova", name: "Dova" }} asleep className="-ml-2 size-30" />
      </div>
      <h1 className="mt-7 font-hand text-[44px] leading-none">Shh, we&apos;re napping</h1>
      <p className="mt-3 max-w-xs text-[19px]">
        Type your secret code to wake us up.
      </p>
      <UnlockForm />
    </main>
  );
}
