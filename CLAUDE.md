@AGENTS.md

# moneylog

A shared expense diary for two people, Sasa and Dova. Sasa owns this repo and handles deployment and CI/CD. README.md covers setup, commands and how check-ins work. This file holds the decisions behind the code, so they aren't undone by accident.

## Working with Sasa

- Talk a new feature or a visible change through before building it.
- Use Tailwind for all styling. Sasa knows it best.
- Run `npm test`, `npm run typecheck` and `npm run lint` before calling something done.
- This repo may be public. Never commit `.env`, `.env.local`, the secret code, or real spending.

## Agreed for version 1

- Each person logs their own spending. No splitting, no who-owes-whom, no income, no budgets.
- Whole rupiah only. The app is in English.
- No accounts. Typing the secret code (`LINK_CODE`, no length rule) lets a device in, then you tap your name once per device.
- You both see everything, but can only edit or delete your own expenses. The server enforces it.
- An expense has an amount, a category, a required title (60 letters at most) and an optional description, called a "note" on screen.
- Categories: Food, Snacks, Transport, Groceries, Bills, Health, Lifestyle, Other. The list is fixed. It lives in `src/lib/types.ts` and in a database check, so change both together.
- The list shows amount, title, category icon and time, plus a small note icon if there's a description. Tapping an expense opens a popup, with Edit and Delete only on your own.
- Recent titles are suggested while typing, and picking one also fills in its category.
- Sasa lives in WIB and Dova in WIT, two hours ahead. "Today" and "yesterday" always follow that person's own clock, so from 22.00 WIB the two of you are on different days.
- The streak is shared and is about yesterday, not today. A day counts once both have added spending or tapped "No spending that day".
- One free oops a month for the two of them together, not one each.

## Database

- The schema in `supabase/schema.sql` was agreed with Sasa. Discuss changes first.
- That file is for a fresh database. Once the app is live, write changes as a separate SQL file for Sasa to run, never as an edit to the original alone.
- The streak and oops are calculated in `src/lib/streak.ts`, never stored.
- Only the server talks to Postgres, through `src/lib/db.ts`. Row level security is on with no policies, which keeps Supabase's public API shut.
- `npm run dev` uses whatever `DATABASE_URL` is in `.env.local`. If that's the live database, test expenses are real ones, so ask before adding or deleting any.

## Speed

- The slow part is each trip between Vercel and Supabase, so keep both in the same region and make as few trips as possible.
- Today, Calendar and Month load through one query, `getSnapshot` in `src/lib/data.ts`. Add to that query instead of making a second one.
- The tabs and the add screen are fetched before they're tapped. `AutoRefresh` keeps them at most a minute old.
- Every screen that loads data has a `loading.tsx`. Links that only change `?day=` or `?month=` don't trigger it, so they use `TapGlow`. Busy buttons use `Dots`.

## Look

Cute and chill, inspired by the Setlog app but with its own identity. The mockup was approved, so keep to it unless Sasa asks for a change.

- Gaegu 700 (`font-hand`) for titles, names and big totals. Nunito 600 and 800 for everything else.
- Colours are theme tokens in `src/app/globals.css`: `ink`, `muted`, `sun` yellow, `sasa` pink, `dova` blue, `berry` for the add button and `line` brown for borders.
- Sasa is a white bunny with a pink ribbon, on the left. Dova is a soft brown bear with a blue bow tie, on the right. Both are faces only, with a dark outline. A character sleeps while that person's yesterday is missing.
- Big rounded shapes and flat colour. The only borders are brown (`line`): 2px around expense cards, where the yellow, pink and blue sections meet and where yellow meets white, and 1px around the category bars. Tap targets are at least 44px.
- Phone first. From the `lg` breakpoint, Today, Calendar and Month all show `LaptopBoard` instead.
- The `short:` variant tightens the add form so the whole keypad fits on small screens.

## Later, not now

1. Version 2: sync to Google Sheets.
2. After that: read bank emails in Gmail with Google Apps Script and offer them as "is this right?" cards.
