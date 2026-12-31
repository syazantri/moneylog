"use client";

import { useLinkStatus } from "next/link";
import { Character } from "./character";

/** Three hopping dots for a button that's busy. */
export function Dots({ label }: { label: string }) {
  return (
    <span className="inline-flex h-6 items-center gap-1.5 align-middle">
      <span className="sr-only">{label}</span>
      {["", "[animation-delay:120ms]", "[animation-delay:240ms]"].map((delay) => (
        <i key={delay} className={`size-2.5 rounded-full bg-current motion-safe:animate-hop ${delay}`} />
      ))}
    </span>
  );
}

/** Lights up a tapped link until its page arrives. The link needs `relative isolate`. */
export function TapGlow({ className }: { className: string }) {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden="true"
      className={`absolute inset-0 -z-10 bg-sun transition-opacity duration-150 ${pending ? "opacity-100 motion-safe:animate-pulse" : "opacity-0"} ${className}`}
    />
  );
}

/** Bunny and bear hopping in turn. Waits a beat, so quick pages don't flash it. */
export function HoppingPair({ className = "size-23" }: { className?: string }) {
  return (
    <div role="status" className="flex animate-appear items-end justify-center">
      <span className="sr-only">Loading</span>
      <span aria-hidden="true" className="motion-safe:animate-hop">
        <Character person={{ id: "sasa", name: "Sasa" }} className={className} />
      </span>
      <span aria-hidden="true" className="motion-safe:animate-hop motion-safe:[animation-delay:240ms]">
        <Character person={{ id: "dova", name: "Dova" }} className={className} />
      </span>
    </div>
  );
}
