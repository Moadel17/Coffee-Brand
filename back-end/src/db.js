import { createClient } from "@libsql/client";
import { AsyncLocalStorage } from "node:async_hooks";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

// Online: Turso (TURSO_DATABASE_URL). Local: a SQLite file, no account needed.
function config() {
  const url = process.env.TURSO_DATABASE_URL;
  if (url) return { url, authToken: process.env.TURSO_AUTH_TOKEN };
  if (process.env.VERCEL) throw new Error("TURSO_DATABASE_URL is missing in the Vercel environment variables");
  const file = process.env.DB_FILE || join(import.meta.dirname, "..", "data", "shop.db");
  mkdirSync(dirname(file), { recursive: true });
  return { url: pathToFileURL(file).href };
}

export const db = createClient(config());

// Queries made inside transaction() must go through the same connection
const current = new AsyncLocalStorage();

const execute = (sql, args) => (current.getStore() ?? db).execute({ sql, args });
const plain = ({ rows, columns }) => rows.map((row) => Object.fromEntries(columns.map((c) => [c, row[c]])));

export const all = async (sql, ...p) => plain(await execute(sql, p));
export const get = async (sql, ...p) => (await all(sql, ...p))[0];
export const run = async (sql, ...p) => {
  const result = await execute(sql, p);
  return { changes: result.rowsAffected, lastInsertRowid: Number(result.lastInsertRowid ?? 0) };
};

export async function transaction(fn) {
  const tx = await db.transaction("write");
  try {
    const result = await current.run(tx, fn);
    await tx.commit();
    return result;
  } finally {
    tx.close(); // rolls back if not committed
  }
}
