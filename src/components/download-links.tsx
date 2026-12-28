/** Free Supabase has no automatic backups, so this is the backup. */
export function DownloadLinks() {
  const link = "inline-flex min-h-11 items-center underline underline-offset-4";
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-4 text-[15px] text-muted">
      <span>Download our data:</span>
      <a href="/export?format=csv" download className={link}>
        Spreadsheet
      </a>
      <a href="/export?format=json" download className={link}>
        Full backup
      </a>
    </p>
  );
}
