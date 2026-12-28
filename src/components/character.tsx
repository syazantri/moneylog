import type { Person } from "@/lib/types";

const line = {
  fill: "none",
  stroke: "#4a3530",
  strokeWidth: 3,
  strokeLinecap: "round",
} as const;

function Cheeks({ left, right, y }: { left: number; right: number; y: number }) {
  return (
    <g fill="#e8536f" opacity=".45">
      <ellipse cx={left} cy={y} rx="7" ry="4.5" />
      <ellipse cx={right} cy={y} rx="7" ry="4.5" />
    </g>
  );
}

function Eyes({ left, right, y, asleep }: { left: number; right: number; y: number; asleep: boolean }) {
  if (asleep)
    return (
      <path
        {...line}
        strokeWidth={3.4}
        d={`M${left - 6} ${y + 1}q6 5 12 0M${right - 6} ${y + 1}q6 5 12 0`}
      />
    );
  return (
    <g fill="#4a3530">
      <circle cx={left} cy={y} r="4.4" />
      <circle cx={right} cy={y} r="4.4" />
    </g>
  );
}

function Bunny({ asleep }: { asleep: boolean }) {
  return (
    <>
      <ellipse cx="42" cy="28" rx="12" ry="27" fill="#ffb8c6" transform="rotate(-8 42 28)" />
      <ellipse cx="42" cy="31" rx="5" ry="17" fill="#ff94a9" transform="rotate(-8 42 31)" />
      <ellipse cx="78" cy="28" rx="12" ry="27" fill="#ffb8c6" transform="rotate(10 78 28)" />
      <ellipse cx="78" cy="31" rx="5" ry="17" fill="#ff94a9" transform="rotate(10 78 31)" />
      <ellipse cx="60" cy="80" rx="43" ry="36" fill="#ffb8c6" />
      <Cheeks left={32} right={88} y={90} />
      <Eyes left={43} right={77} y={77} asleep={asleep} />
      <path {...line} d="M55 86q2.5 4 5 0q2.5 4 5 0" />
    </>
  );
}

const SPIKES = [
  "translate(56 28)",
  "translate(80 35) rotate(32)",
  "translate(96 54) rotate(62)",
  "translate(102 77) rotate(88)",
];

function Dino({ asleep }: { asleep: boolean }) {
  return (
    <>
      <g fill="#5a9fdb" stroke="#5a9fdb" strokeWidth="4" strokeLinejoin="round">
        {SPIKES.map((transform) => (
          <path key={transform} d="M-11 6Q-3 -6 0 -17Q3 -6 11 6z" transform={transform} />
        ))}
      </g>
      <path
        d="M57 26C82 26 98 44 98 70C98 98 82 114 56 114C28 114 10 104 10 88C10 78 15 72 20 66C20 42 34 26 57 26z"
        fill="#a9d3f5"
      />
      <path
        d="M12 84C14 74 34 71 54 71S94 74 95 84C96 102 80 114 56 114C28 114 10 104 12 84z"
        fill="#d3e9fb"
      />
      <g fill="#7db9ea">
        <circle cx="48" cy="79" r="2.2" />
        <circle cx="62" cy="79" r="2.2" />
      </g>
      <Cheeks left={25} right={86} y={80} />
      <Eyes left={40} right={72} y={63} asleep={asleep} />
      <path {...line} d="M36 91q19 13 38 0" />
      <path d="M43 95l3.5 7 4-4.8zM67 95l-3.5 7-4-4.8z" fill="#fff" />
    </>
  );
}

export function Character({
  person,
  asleep = false,
  className,
}: {
  person: Pick<Person, "id" | "name">;
  asleep?: boolean;
  className: string;
}) {
  return (
    <svg
      role="img"
      aria-label={asleep ? `${person.name}, asleep` : person.name}
      viewBox="0 0 120 120"
      className={`block flex-none overflow-visible ${className}`}
    >
      {person.id === "sasa" ? <Bunny asleep={asleep} /> : <Dino asleep={asleep} />}
    </svg>
  );
}
