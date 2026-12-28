"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-sun px-6 text-center">
      <h1 className="font-hand text-[44px] leading-none">Oh no, something broke</h1>
      <p className="text-[19px]">Your expenses are safe. Wait a moment, then try again.</p>
      <button
        type="button"
        onClick={reset}
        className="min-h-14 rounded-full bg-ink px-8 text-xl font-extrabold text-white"
      >
        Try again
      </button>
    </main>
  );
}
