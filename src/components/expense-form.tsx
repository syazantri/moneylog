"use client";

import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { addExpense, updateExpense } from "@/app/actions";
import type { Suggestion } from "@/lib/data";
import { shortDate } from "@/lib/dates";
import { rupiah } from "@/lib/money";
import { CATEGORIES, type Expense, type Person } from "@/lib/types";
import { MAX_DESCRIPTION, MAX_TITLE } from "@/lib/validate";
import { Character } from "./character";
import { DeleteButton } from "./delete-button";
import { Icon } from "./icons";
import { Dots } from "./loading";
import { personStyle } from "./person-style";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "000", "0"];
const MAX_DIGITS = 9;

const cleanDigits = (text: string) =>
  text.replace(/\D/g, "").replace(/^0+/, "").slice(0, MAX_DIGITS);

const pill =
  "h-11 rounded-full font-extrabold whitespace-nowrap bg-white aria-pressed:bg-ink aria-pressed:text-white";

export function ExpenseForm({
  me,
  suggestions,
  startDay,
  expense,
  backHref,
}: {
  me: Person;
  suggestions: Suggestion[];
  startDay: string;
  /** Set when editing. */
  expense?: Expense;
  backHref: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const [digits, setDigits] = useState(expense ? String(expense.amount) : "");
  const [category, setCategory] = useState(expense?.category ?? "food");
  const [categoryPicked, setCategoryPicked] = useState(Boolean(expense));
  const [title, setTitle] = useState(expense?.title ?? "");
  const [titleOpen, setTitleOpen] = useState(false);
  const [note, setNote] = useState(expense?.description ?? "");
  const [noteOpen, setNoteOpen] = useState(Boolean(expense?.description));
  const [pickedDay, setPickedDay] = useState<string | null>(null);
  const [time, setTime] = useState(expense?.spentTime ?? null);
  const [timeOpen, setTimeOpen] = useState(false);

  // Until a day is tapped this follows startDay, so a form left open past
  // midnight still says "Today" and means it.
  const day = pickedDay ?? startDay;
  const isToday = day === me.today;
  const isOlder = day < me.yesterday;

  const pickDay = (next: string) => {
    if (!next || next === day) return;
    setPickedDay(next);
    setTime(next === expense?.spentDate ? expense.spentTime : null);
    setTimeOpen(false);
  };

  const query = title.trim().toLowerCase();
  const matches = suggestions
    .filter((s) => s.title.toLowerCase() !== query && s.title.toLowerCase().includes(query))
    .slice(0, 5);

  const pickTitle = (suggestion: Suggestion) => {
    setTitle(suggestion.title);
    setError("");
    if (!categoryPicked) setCategory(suggestion.category);
    setTitleOpen(false);
  };

  const shownTime = time ?? me.time;
  const [hour, minute] = shownTime.split(":").map(Number);
  const moveTime = (minutes: number) => {
    const next = (hour * 60 + minute + minutes + 1440) % 1440;
    const two = (n: number) => String(n).padStart(2, "0");
    setTime(`${two(Math.floor(next / 60))}:${two(next % 60)}`);
  };

  const save = () => {
    const input = {
      amount: Number(digits),
      category,
      title,
      description: note,
      spentDate: day,
      spentTime: time,
    };
    setError("");
    startTransition(async () => {
      try {
        const problem = expense
          ? await updateExpense(expense.id, input)
          : await addExpense(input);
        if (problem) setError(problem.error);
      } catch (error) {
        unstable_rethrow(error); // going to the next screen counts as a throw
        setError("That didn't save. Check your internet and try again.");
      }
    });
  };

  const hint = time
    ? `On ${me.name}'s clock, ${me.zone}.`
    : isToday
      ? `Saved with the time now, ${me.zone}. Tap it to change.`
      : isOlder
        ? "Older days don't change your streak."
        : "Time is optional for yesterday.";

  return (
    <div className="min-h-dvh">
      <form
        noValidate
        onChange={() => setError("")}
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
        className="mx-auto flex min-h-dvh max-w-md flex-col px-4 lg:min-h-0 lg:pt-6"
      >
        <header className="flex items-center justify-between pt-3.5 short:pt-2">
          <Link href={backHref} aria-label="Back" className="-ml-1 grid size-11 place-items-center">
            <Icon name="back" className="size-7" />
          </Link>
          <h1 className="font-hand text-[32px] leading-none">
            {expense ? "Edit expense" : `${me.name} spent`}
          </h1>
          <div className="grid size-11.5 flex-none place-items-center rounded-full bg-white">
            <Character person={me} small className="size-9.5" />
          </div>
        </header>

        <label className="mt-3 mb-3.5 flex h-26 flex-none items-center justify-center gap-2 rounded-[28px] bg-white px-4 text-[50px] leading-none font-extrabold focus-within:outline-3 focus-within:outline-ink short:my-2 short:h-14 short:text-[34px]">
          <span className="text-[23px] text-muted">Rp</span>
          {/* The keypad below does the typing on phones; laptops can just type. */}
          <input
            aria-label="Amount in rupiah"
            inputMode="none"
            autoComplete="off"
            value={digits ? rupiah(digits) : ""}
            placeholder="0"
            onChange={(event) => setDigits(cleanDigits(event.target.value))}
            className="field-sizing-content max-w-[85%] min-w-[1ch] bg-transparent outline-none placeholder:text-ink/30"
          />
        </label>

        <div role="group" aria-label="Category" className="grid grid-cols-4 gap-2 short:gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category === c.id}
              onClick={() => {
                setCategory(c.id);
                setCategoryPicked(true);
              }}
              className={`${pill} text-base max-[370px]:text-sm`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between pt-1.5 short:pt-0">
          <label htmlFor="title">What was it?</label>
          {!noteOpen && (
            <button
              type="button"
              onClick={() => setNoteOpen(true)}
              className="flex h-11 items-center gap-1 text-base font-extrabold short:h-9"
            >
              <Icon name="note" className="size-5" />
              Add a note
            </button>
          )}
          {noteOpen && <span className="h-11 short:h-9" />}
        </div>
        <div
          className="relative"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setTitleOpen(false);
          }}
        >
          <input
            id="title"
            value={title}
            maxLength={MAX_TITLE}
            autoComplete="off"
            enterKeyHint="done"
            onFocus={() => setTitleOpen(true)}
            onChange={(event) => {
              setTitle(event.target.value);
              setTitleOpen(true);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") setTitleOpen(false);
              // On a phone, "done" puts the keyboard away instead of saving.
              if (event.key === "Enter") {
                event.preventDefault();
                event.currentTarget.blur();
              }
            }}
            className="h-12 w-full rounded-[18px] bg-white px-4"
          />
          {titleOpen && matches.length > 0 && (
            <div
              role="group"
              aria-label="Recent titles"
              className="absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-[18px] bg-white py-1 shadow-[0_8px_24px_rgb(74_53_48/0.25)]"
            >
              {matches.map((s) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => pickTitle(s)}
                  className="flex min-h-11 w-full items-center gap-2.5 px-4 text-left hover:bg-sun/60"
                >
                  <Icon name={s.category} className="size-5 text-muted" />
                  <span className="truncate">{s.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        {noteOpen && (
          <textarea
            aria-label="Note (optional)"
            placeholder="Your note (optional)"
            autoFocus={!expense}
            value={note}
            maxLength={MAX_DESCRIPTION}
            rows={2}
            onChange={(event) => setNote(event.target.value)}
            className="mt-2 w-full flex-none resize-none rounded-[18px] bg-white px-4 py-3 placeholder:text-muted"
          />
        )}

        <div className="flex flex-wrap justify-between gap-1.5 pt-3 short:pt-2">
          <div className="flex gap-1.5">
            <button
              type="button"
              aria-pressed={isToday}
              onClick={() => pickDay(me.today)}
              className={`${pill} px-3 text-[15px]`}
            >
              Today
            </button>
            {!isOlder && (
              <button
                type="button"
                aria-pressed={day === me.yesterday}
                onClick={() => pickDay(me.yesterday)}
                className={`${pill} px-3 text-[15px]`}
              >
                Yesterday
              </button>
            )}
            <span
              className={`relative grid h-11 min-w-11 place-items-center rounded-full text-[15px] font-extrabold focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-ink ${isOlder ? "bg-ink px-3 text-white" : "bg-white"}`}
            >
              {isOlder ? shortDate(day) : <Icon name="calendar" className="size-5.5" />}
              <input
                type="date"
                aria-label="Pick another day"
                value={day}
                max={me.today}
                onChange={(event) => {
                  if (event.target.value <= me.today) pickDay(event.target.value);
                }}
                onClick={(event) => {
                  try {
                    event.currentTarget.showPicker();
                  } catch {
                    // Older browsers open their own picker.
                  }
                }}
                className="absolute inset-0 size-full cursor-pointer opacity-0"
              />
            </span>
          </div>
          <button
            type="button"
            aria-expanded={timeOpen}
            onClick={() => {
              setTimeOpen(!timeOpen);
              // With a note open the clock can start below the fold.
              if (!timeOpen)
                requestAnimationFrame(() => window.scrollTo({ top: document.body.scrollHeight }));
            }}
            className="flex h-11 items-center gap-1.5 rounded-full bg-sun px-3 text-[15px] font-extrabold whitespace-nowrap"
          >
            <Icon name="clock" className="size-5" />
            <span>
              {time ?? (isToday ? <><span className="max-[385px]:sr-only">Now, </span>{me.time}</> : "Add time")}
            </span>
          </button>
        </div>
        {/* The everyday hint makes way for the keypad on small screens. */}
        <p className={`mt-2 text-[15px] short:mt-1 ${isToday && !time ? "short:sr-only" : ""}`}>
          {hint}
        </p>

        <div className="mt-auto pt-2.5 short:pt-1.5">
          {timeOpen ? (
            <div className="flex h-59 flex-col justify-between rounded-[26px] bg-white p-3.5">
              <div className="flex items-center justify-center gap-3">
                <TimeDial name="hour" value={shownTime.slice(0, 2)} step={60} onMove={moveTime} />
                <span className="text-[44px] leading-tight font-extrabold">:</span>
                <TimeDial name="minute" value={shownTime.slice(3)} step={5} onMove={moveTime} />
              </div>
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTime(null);
                    setTimeOpen(false);
                  }}
                  className="h-11 rounded-full bg-sun px-4.5 text-base font-extrabold"
                >
                  {isToday ? "Use now" : "No time"}
                </button>
                <button
                  type="button"
                  onClick={() => setTimeOpen(false)}
                  className="h-11 rounded-full bg-ink px-6.5 text-base font-extrabold text-white"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2 short:gap-1.5">
              {KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setError("");
                    setDigits((old) =>
                      (old + key).length > MAX_DIGITS ? old : cleanDigits(old + key),
                    );
                  }}
                  className="h-12.5 touch-manipulation rounded-[18px] bg-white text-[25px] font-extrabold active:bg-sun short:h-10"
                >
                  {key}
                </button>
              ))}
              <button
                type="button"
                aria-label="Delete last digit"
                onClick={() => setDigits((old) => old.slice(0, -1))}
                className="grid h-12.5 touch-manipulation place-items-center rounded-[18px] bg-white active:bg-sun short:h-10"
              >
                <Icon name="erase" className="size-7" />
              </button>
            </div>
          )}
        </div>

        <div
          className={`sticky bottom-0 -mx-4 px-4 pt-2.5 pb-[max(1.125rem,env(safe-area-inset-bottom))] short:pt-2 short:pb-[max(0.5rem,env(safe-area-inset-bottom))] ${personStyle[me.id].bg}`}
        >
          {error && (
            <p role="alert" className="mb-2 rounded-2xl bg-sun px-4 py-2 text-center">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            {expense && <DeleteButton id={expense.id} className="bg-white" leave />}
            <button
              type="submit"
              disabled={pending}
              className="h-14 flex-1 rounded-full bg-ink text-xl font-extrabold text-white disabled:opacity-70 short:h-12"
            >
              {pending ? <Dots label="Saving" /> : expense ? "Save changes" : "Save it"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function TimeDial({
  name,
  value,
  step,
  onMove,
}: {
  name: string;
  value: string;
  step: number;
  onMove: (minutes: number) => void;
}) {
  const button = "h-11 w-18 rounded-[18px] bg-sun text-[28px] leading-none font-extrabold";
  return (
    <div className="flex flex-col items-center gap-0.5">
      <button type="button" aria-label={`Later ${name}`} onClick={() => onMove(step)} className={button}>
        +
      </button>
      <span className="text-[40px] leading-[1.1] font-extrabold tabular-nums">{value}</span>
      <button type="button" aria-label={`Earlier ${name}`} onClick={() => onMove(-step)} className={button}>
        −
      </button>
    </div>
  );
}
