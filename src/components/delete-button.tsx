"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteExpense } from "@/app/actions";
import { Dots } from "./loading";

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
  const [sure, setSure] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const remove = () =>
    startTransition(async () => {
      try {
        const problem = await deleteExpense(id, leave);
        if (problem) setError(problem.error);
      } catch (error) {
        unstable_rethrow(error); // going to the next screen counts as a throw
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
      {pending ? <Dots label="Deleting" /> : error || (sure ? "Really delete?" : "Delete")}
    </button>
  );
}
