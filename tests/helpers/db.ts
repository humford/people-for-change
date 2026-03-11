import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { createDatabaseClient } from "@/db/client";

export function createTestDb() {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "people-for-change-"));
  const dbPath = path.join(directory, "test.sqlite");
  const client = createDatabaseClient(dbPath);
  const migrationSql = fs.readFileSync(path.join(process.cwd(), "db", "migrations", "0001_initial.sql"), "utf8");
  client.sqlite.exec(migrationSql);

  return {
    ...client,
    cleanup() {
      client.sqlite.close();
      fs.rmSync(directory, { recursive: true, force: true });
    }
  };
}
