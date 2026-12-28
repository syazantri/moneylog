import "server-only";
import postgres from "postgres";

function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is missing.");
  const local = ["localhost", "127.0.0.1"].includes(new URL(url).hostname);
  return postgres(url, {
    ssl: local ? false : "require",
    prepare: false, // Supabase's transaction pooler doesn't keep prepared statements
    max: 3,
    max_pipeline: 1, // the pooler stalls when queries share a connection, so extra ones wait
    idle_timeout: 20,
    connect_timeout: 10,
  });
}

// Kept on globalThis so hot reloading in development reuses one connection pool.
const store = globalThis as unknown as { sql?: ReturnType<typeof connect> };

export const db = () => (store.sql ??= connect());
export type Tx = postgres.TransactionSql;
