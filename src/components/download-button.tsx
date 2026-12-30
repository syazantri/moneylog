"use client";

import { useRef } from "react";
import { Icon } from "./icons";

const files = [
  { format: "csv", name: "Spreadsheet", about: "All expenses, for Excel or Sheets" },
  { format: "json", name: "Full backup", about: "Expenses and check-ins, to keep safe" },
];

/** Free Supabase has no automatic backups, so this is the backup. */
export function DownloadButton({ className = "" }: { className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  return (
    <>
      <button
        type="button"
        aria-label="Download our data"
        title="Download our data"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className={`grid size-11 place-items-center rounded-full ${className}`}
      >
        <Icon name="download" />
      </button>
      <dialog
        ref={dialog}
        aria-label="Download our data"
        onClick={(event) => event.target === event.currentTarget && close()}
        className="m-auto mb-0 w-full max-w-md rounded-t-[32px] bg-white text-left text-ink backdrop:bg-ink/50 sm:mb-auto sm:rounded-[32px]"
      >
        <div className="flex flex-col gap-2.5 px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between">
            <h2 className="font-hand text-[32px] leading-none">Download our data</h2>
            <button
              type="button"
              aria-label="Close"
              onClick={close}
              className="-mr-2 grid size-11 place-items-center"
            >
              <Icon name="close" />
            </button>
          </div>
          {files.map(({ format, name, about }) => (
            <a
              key={format}
              href={`/export?format=${format}`}
              download
              onClick={close}
              className="flex items-center gap-3 rounded-[20px] bg-sun/50 px-4 py-3"
            >
              <Icon name="download" />
              <span>
                <span className="block text-xl font-extrabold">{name}</span>
                <span className="block text-[15px] text-muted">{about}</span>
              </span>
            </a>
          ))}
        </div>
      </dialog>
    </>
  );
}
