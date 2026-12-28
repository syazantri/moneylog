"use client";

import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";
import { Dots } from "./loading";

/** Shows it's busy while its form is being sent. */
export function SubmitButton({ children, ...props }: ComponentProps<"button">) {
  const { pending, data } = useFormStatus();
  // With several buttons in one form, only the tapped one is busy.
  const tapped = pending && (!props.name || data.get(props.name) === props.value);
  return (
    <button type="submit" disabled={pending} {...props}>
      {tapped ? <Dots label="One moment" /> : children}
    </button>
  );
}
