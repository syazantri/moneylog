"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteExpense } from "@/app/actions";

/** Asks once more before deleting. `leave` goes back to that day afterwards. */
export function DeleteButton({
  id,
  className,
  leave = false,
}: {
  id: string;
  className: string;
  leave?: boolean;
}) {
  const router = useRouter();
  const [sure, setSure] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const remove = () =>
    startTransition(async () => {
      try {
        const result = await deleteExpense(id);
        if ("error" in result) setError(result.error);
        else if (leave) router.replace(result.goTo);
      } catch {
        setError("Try again");
      }
    });

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => (sure ? remove() : setSure(true))}
      onBlur={() => setSure(false)}
      className={`h-14 flex-none rounded-full px-5.5 text-lg font-extrabold disabled:opacity-60 ${sure ? "bg-berry text-white" : className}`}
    >
      {pending ? "Deleting" : error || (sure ? "Really delete?" : "Delete")}
    </button>
  );
}
