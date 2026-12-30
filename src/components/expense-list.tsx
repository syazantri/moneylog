"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { longDate, weekday } from "@/lib/dates";
import { rupiah } from "@/lib/money";
import { categoryName, type Expense, type Person } from "@/lib/types";
import { DeleteButton } from "./delete-button";
import { Icon } from "./icons";

export function ExpenseList({
  expenses,
  person,
  mine,
}: {
  expenses: Expense[];
  person: Person;
  mine: boolean;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = expenses.find((e) => e.id === openId);

  return (
    <>
      {expenses.map((expense) => (
        <button
          key={expense.id}
          type="button"
          aria-haspopup="dialog"
          onClick={() => setOpenId(expense.id)}
          className="block w-full rounded-[20px] bg-white px-3 py-2.5 text-left border-2 border-[#8b5a3c]"
        >
          <span className="flex items-center gap-1.5 text-[15px] text-muted">
            <Icon name={expense.category} className="size-5.5 text-ink" />
            <span className="sr-only">{categoryName(expense.category)}</span>
            {expense.description && (
              <>
                <Icon name="note" className="size-4" />
                <span className="sr-only">Has a note</span>
              </>
            )}
            <span className="ml-auto">{expense.spentTime}</span>
          </span>
          <span className="mt-1 block text-[23px] leading-[1.15] font-extrabold max-[370px]:text-xl">
            {rupiah(expense.amount)}
          </span>
          <span className="block text-base wrap-anywhere">{expense.title}</span>
        </button>
      ))}
      {open && (
        <ExpensePopup
          key={open.id}
          expense={open}
          person={person}
          mine={mine}
          onClose={() => setOpenId(null)}
        />
      )}
    </>
  );
}

function ExpensePopup({
  expense,
  person,
  mine,
  onClose,
}: {
  expense: Expense;
  person: Person;
  mine: boolean;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={expense.title}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      className="m-auto mb-0 w-full max-w-md rounded-t-[32px] bg-white text-ink backdrop:bg-ink/50 sm:mb-auto sm:rounded-[32px]"
    >
      <div className="flex flex-col gap-4 px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 rounded-full bg-sun py-2 pr-4 pl-3 text-base font-extrabold">
            <Icon name={expense.category} className="size-5.5" />
            {categoryName(expense.category)}
          </span>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
            className="-mr-2 grid size-11 place-items-center"
          >
            <Icon name="close" />
          </button>
        </div>
        <div>
          <h2 className="font-hand text-[32px] leading-none wrap-anywhere">{expense.title}</h2>
          <p className="mt-2 text-[34px] leading-none font-extrabold">
            <span className="mr-1.5 text-xl text-muted">Rp</span>
            {rupiah(expense.amount)}
          </p>
          <p className="mt-2.5 text-muted">
            {person.name}, {weekday(expense.spentDate)} {longDate(expense.spentDate)}
            {expense.spentTime && `, ${expense.spentTime} ${person.zone}`}
          </p>
        </div>
        {expense.description && (
          <p className="max-h-[35dvh] overflow-y-auto rounded-[20px] bg-sun/50 px-4 py-3 wrap-anywhere whitespace-pre-wrap">
            {expense.description}
          </p>
        )}
        {mine && (
          <div className="flex gap-2">
            <DeleteButton id={expense.id} className="bg-sasa/50" />
            <Link
              href={`/edit/${expense.id}`}
              className="grid h-14 flex-1 place-items-center rounded-full bg-ink text-xl font-extrabold text-white"
            >
              Edit
            </Link>
          </div>
        )}
      </div>
    </dialog>
  );
}
