import fs from "node:fs";
import path from "node:path";

import { getDatabaseClient } from "./client";

const MIGRATIONS_DIR = path.join(process.cwd(), "db", "migrations");

function main() {
  const { sqlite } = getDatabaseClient();
  sqlite.exec(
    "CREATE TABLE IF NOT EXISTS __migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE, applied_at TEXT NOT NULL)"
  );

  const appliedRows = sqlite.prepare("SELECT name FROM __migrations").all() as Array<{ name: string }>;
  const applied = new Set(appliedRows.map((row) => row.name));

  const migrationFiles = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith(".sql"))
    .sort((left, right) => left.localeCompare(right));

  for (const fileName of migrationFiles) {
    if (applied.has(fileName)) {
      continue;
    }

    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, fileName), "utf8");
    const apply = sqlite.transaction(() => {
      sqlite.exec(sql);
      sqlite
        .prepare("INSERT INTO __migrations (name, applied_at) VALUES (?, ?)")
        .run(fileName, new Date().toISOString());
    });

    apply();
    console.log(`Applied migration ${fileName}`);
  }
}

main();
