import type { Person } from "@/lib/types";

const INK = "#4a3530";

/** Both faces share a head, eyes, cheeks and mouth. The eyes sit at `y`. */
function Face({ y, asleep }: { y: number; asleep: boolean }) {
  return (
    <>
      <g fill="#ff94a9" stroke="none" opacity=".75">
        <ellipse cx="54" cy="117" rx="11" ry="7.5" />
        <ellipse cx="146" cy="117" rx="11" ry="7.5" />
      </g>
      {asleep ? (
        <path d={`M61 ${y}q9 8 18 0M121 ${y}q9 8 18 0`} fill="none" />
      ) : (
        <g stroke="none">
          <g fill={INK}>
            <circle cx="70" cy={y} r="8" />
            <circle cx="130" cy={y} r="8" />
          </g>
          <g fill="#fff">
            <circle cx="72.5" cy={y - 3} r="2.5" />
            <circle cx="132.5" cy={y - 3} r="2.5" />
          </g>
        </g>
      )}
    </>
  );
}

const HEAD = "M100 40C140 40 165 62 165 96C165 129 140 146 100 146C60 146 35 129 35 96C35 62 60 40 100 40z";

/** Sasa's hair ribbon and Dova's bow tie are the same bow. */
function Bow({ transform, fill, knot, line }: { transform: string; fill: string; knot: string; line: number }) {
  return (
    <g transform={transform} fill={fill} strokeWidth={line}>
      <path d="M0 0C-8 -13 -20 -13 -20 -6V8C-20 14 -8 12 0 0C8 -13 20 -13 20 -6V8C20 14 8 12 0 0z" />
      <circle r="5.5" fill={knot} />
    </g>
  );
}

function Bunny({ asleep, line }: { asleep: boolean; line: number }) {
  return (
    <g fill="#fff">
      <ellipse cx="70" cy="29" rx="19" ry="33" transform="rotate(-10 70 29)" />
      <ellipse cx="131" cy="29" rx="19" ry="33" transform="rotate(12 131 29)" />
      <g fill="#ffb8c6" stroke="none">
        <ellipse cx="70" cy="30" rx="8" ry="19" transform="rotate(-10 70 30)" />
        <ellipse cx="131" cy="28" rx="8" ry="19" transform="rotate(12 131 28)" />
      </g>
      <path d={HEAD} />
      <Face y={101} asleep={asleep} />
      <path d="M91 107q4.5 6 9 0q4.5 6 9 0" fill="none" strokeWidth="5" />
      <Bow
        transform="translate(134 50) rotate(14) scale(1.3)"
        fill="#ff94a9"
        knot="#e8536f"
        line={line / 1.4}
      />
    </g>
  );
}

function Bear({ asleep, line }: { asleep: boolean; line: number }) {
  return (
    <g fill="#d9b08c">
      <circle cx="56" cy="50" r="21" />
      <circle cx="144" cy="50" r="21" />
      <g fill="#f3d9bf" stroke="none">
        <circle cx="57" cy="52" r="10" />
        <circle cx="143" cy="52" r="10" />
      </g>
      <path d={HEAD} />
      <ellipse cx="100" cy="116" rx="25" ry="18" fill="#f8e8d6" stroke="none" />
      <Face y={97} asleep={asleep} />
      <ellipse cx="100" cy="107" rx="7" ry="5" fill={INK} stroke="none" />
      <path d="M91 117q4.5 6 9 0q4.5 6 9 0" fill="none" strokeWidth="5" />
      <Bow
        transform="translate(100 152) scale(1.75 1.45)"
        fill="#4a9fe0"
        knot="#2f78b8"
        line={line / 1.75}
      />
    </g>
  );
}

export function Character({
  person,
  asleep = false,
  small = false,
  className,
}: {
  person: Pick<Person, "id" | "name">;
  asleep?: boolean;
  /** Thicker lines, for icon sizes. */
  small?: boolean;
  className: string;
}) {
  const line = small ? 7 : 5.5;
  const isSasa = person.id === "sasa";
  return (
    <svg
      role="img"
      aria-label={asleep ? `${person.name}, asleep` : person.name}
      viewBox={isSasa ? "20 -9 160 160" : "20 17 160 160"}
      stroke={INK}
      strokeWidth={line}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`block flex-none overflow-visible ${className}`}
    >
      {isSasa ? <Bunny asleep={asleep} line={line} /> : <Bear asleep={asleep} line={line} />}
    </svg>
  );
}
