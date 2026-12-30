# moneylog

Sasa and Dova's little expense diary. Each of you logs your own spending in rupiah, sees the other's next to it, and keeps one shared streak going.

Next.js, TypeScript, Tailwind CSS and Supabase Postgres.

## Set it up

1. **Database.** In Supabase, open the SQL Editor, paste in [`supabase/schema.sql`](supabase/schema.sql) and run it once. It creates the three tables and adds you both.
2. **Environment variables.** Set these in Vercel. For your own computer, copy `.env.example` to `.env.local`.

   | Name | What it is |
   |---|---|
   | `DATABASE_URL` | In Supabase, press **Connect** and copy the **Transaction pooler** string (port 6543). Put your database password in it. If the password has symbols, URL-encode them. |
   | `LINK_CODE` | The secret part of your private link, at least 24 letters and numbers. Make one with `openssl rand -hex 24`. |

3. **Open your link** once on each phone and laptop: `https://your-site/k/<LINK_CODE>`. Then tap your name.

**Keep both in the same region.** This matters most for speed. Check the region in Supabase, then pick the matching one in Vercel under Settings > Functions, and redeploy. Singapore is the closest to you both.

Keep `LINK_CODE` and `DATABASE_URL` out of the repository. If the link leaks, change `LINK_CODE` and redeploy: every device is locked out until it opens the new link.

## Run it on your computer

Needs Node 22 or newer.

```bash
npm install
npm run dev        # http://localhost:3000/k/<LINK_CODE>
npm test           # streak, dates, input checks
npm run typecheck
npm run lint
npm run build
```

## How things work

- **Days** follow each person's own clock: WIB for Sasa, WIT for Dova. The time zones live in the `people` table.
- **Check-ins.** Adding an expense for today or yesterday checks you in for that day. So does "No spending that day". Deleting a day's only expense takes the check-in back while that day is still today or yesterday. Older expenses count in the totals but never touch check-ins.
- **Streak.** Worked out from check-ins in [`src/lib/streak.ts`](src/lib/streak.ts), never stored. It counts days that are over for both of you, so today isn't in it.
- **Oops.** The first missed day each month is forgiven, for the two of you together: the streak stays but doesn't grow. The next miss resets it. An oops isn't used up while the streak is at 0.
- **Only your own.** The server checks that an expense belongs to the name picked on that device. There's no login, so this prevents accidents, not mischief.
- **Backups.** Free Supabase has none, so tap the download icon on the Month screen (or at the bottom right on a laptop) now and then. "Spreadsheet" is a CSV of expenses. "Full backup" is JSON with check-ins too.

## Where things are

```
supabase/schema.sql   database setup
src/app               pages, server actions, private link, download
src/components        what you see
src/lib               database, dates, streak, input checks
src/app/globals.css   colours and fonts (Tailwind theme)
tests                 unit tests
```
