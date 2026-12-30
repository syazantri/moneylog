"use client";

import { useActionState } from "react";
import { unlock } from "@/app/actions";

export function UnlockForm() {
  const [{ error }, action, pending] = useActionState(unlock, { error: "" });
  return (
    <form action={action} className="mt-6 flex w-full max-w-xs flex-col gap-3">
      <input
        type="password"
        name="code"
        aria-label="Secret code"
        placeholder="Secret code"
        autoComplete="current-password"
        required
        className="h-12 w-full rounded-[18px] bg-white px-4 text-center placeholder:text-muted"
      />
      <button
        type="submit"
        disabled={pending}
        className="h-14 rounded-full bg-ink text-xl font-extrabold text-white disabled:opacity-60"
      >
        {pending ? "Checking" : "Let me in"}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
