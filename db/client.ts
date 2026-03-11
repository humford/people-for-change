import fs from "node:fs";
import path from "node:path";

import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";

import * as schema from "./schema";

export type AppDatabase = BetterSQLite3Database<typeof schema>;

function resolveDbPath() {
  return process.env.SQLITE_DB_PATH ?? path.join(process.cwd(), "data", "ballot-app.sqlite");
}

export function createDatabaseClient(dbPath = resolveDbPath()) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");

  const db = drizzle(sqlite, { schema });
  return { db, sqlite };
}

declare global {
  var __peopleForChangeDb: ReturnType<typeof createDatabaseClient> | undefined;
}

export function getDatabaseClient() {
  if (!globalThis.__peopleForChangeDb) {
    globalThis.__peopleForChangeDb = createDatabaseClient();
  }

  return globalThis.__peopleForChangeDb;
}

export const db = getDatabaseClient().db;
export const sqlite = getDatabaseClient().sqlite;
