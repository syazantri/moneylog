import type { ReactNode } from "react";
import type { CategoryId } from "@/lib/types";

const shapes = {
  food: <path d="M3 11h18a9 9 0 0 1-18 0zM8 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4" />,
  snacks: (
    <>
      <path d="M12 3a9 9 0 1 0 9 9 4 4 0 0 1-4.5-4.5A4 4 0 0 1 12 3z" />
      <path d="M8.5 9.5v.01M8 14.5v.01M12.5 12.5v.01M14 16.5v.01" strokeWidth="2.6" />
    </>
  ),
  transport: (
    <>
      <path d="M4 16V11l2-5h12l2 5v5zM4 11h16" />
      <circle cx="8" cy="17" r="2" />
      <circle cx="16" cy="17" r="2" />
    </>
  ),
  groceries: <path d="M3 10h18l-2 10H5zM8 10l3-6M16 10l-3-6M9 14v3M15 14v3" />,
  bills: <path d="M13 2 5 13h6l-1 9 9-12h-6z" />,
  health: (
    <path d="M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5C21 12 19 15 12 20z" />
  ),
  lifestyle: (
    <path d="m12 3 2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.4 20l1.3-6.2L3 9.5l6.3-.7z" />
  ),
  other: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12v.01M12 12v.01M16 12v.01" strokeWidth="2.6" />
    </>
  ),
  home: <path d="M4 11 12 4l8 7v9H4zM10 20v-5h4v5" />,
  calendar: <path d="M4 6h16v14H4zM4 11h16M8 3v5M16 3v5" />,
  month: <path d="M5 20v-7M12 20V5M19 20v-10" strokeWidth="4" />,
  plus: <path d="M12 5v14M5 12h14" strokeWidth="3" />,
  back: <path d="m14 5-7 7 7 7" strokeWidth="2.6" />,
  next: <path d="m10 5 7 7-7 7" strokeWidth="2.6" />,
  erase: <path d="M8 5h13v14H8l-6-7zM12 9l5 6M17 9l-5 6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  note: <path d="M5 4h14v11l-5 5H5zM14 20v-5h5M8.5 9h7M8.5 13h3" />,
  download: <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" strokeWidth="2.6" />,
  close: <path d="M6 6l12 12M18 6 6 18" strokeWidth="2.6" />,
} satisfies Record<string, ReactNode> & Record<CategoryId, ReactNode>;

export function Icon({
  name,
  className = "size-6",
}: {
  name: keyof typeof shapes;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`block flex-none ${className}`}
    >
      {shapes[name]}
    </svg>
  );
}
