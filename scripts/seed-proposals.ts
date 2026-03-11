import fs from "node:fs";
import path from "node:path";

import { parse } from "csv-parse/sync";

import { getDatabaseClient } from "../db/client";
import { proposals } from "../db/schema";
import { coerceCategory } from "../lib/categories";

const CSV_PATH = path.join(process.cwd(), "data", "ballot_propositions.csv");

type CsvProposal = {
  title: string;
  description: string;
  category: string;
  author_name?: string;
};

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function main() {
  const { db } = getDatabaseClient();

  if (!fs.existsSync(CSV_PATH)) {
    console.log(`Seed file not found at ${CSV_PATH}. Skipping import.`);
    return;
  }

  const csv = fs.readFileSync(CSV_PATH, "utf8");
  const rows = parse(csv, {
    columns: true,
    skip_empty_lines: true,
    trim: true
  }) as CsvProposal[];

  const existingKeys = new Set(
    db
      .select({
        title: proposals.title,
        description: proposals.description
      })
      .from(proposals)
      .all()
      .map((row) => `${normalize(row.title)}::${normalize(row.description)}`)
  );

  let inserted = 0;
  for (const row of rows) {
    const title = row.title?.trim();
    const description = row.description?.trim();
    if (!title || !description) {
      continue;
    }

    const dedupeKey = `${normalize(title)}::${normalize(description)}`;
    if (existingKeys.has(dedupeKey)) {
      continue;
    }

    db.insert(proposals)
      .values({
        title,
        description,
        category: coerceCategory(row.category),
        authorName: row.author_name?.trim() || "People for Change",
        visitorId: "seed-import"
      })
      .run();
    existingKeys.add(dedupeKey);
    inserted += 1;
  }

  console.log(`Imported ${inserted} proposals from ${CSV_PATH}`);
}

main();
