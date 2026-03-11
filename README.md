# People for Change

California ballot proposition idea board built with Next.js, Drizzle, and SQLite.

## Stack

- Next.js App Router with TypeScript
- Drizzle ORM + `better-sqlite3`
- Zod validation
- Vitest and Playwright test harnesses

## Local setup

1. Install dependencies with `npm install`
2. Copy `.env.example` to `.env`
3. Run migrations with `npm run db:migrate`
4. Optionally add `data/ballot_propositions.csv`
5. Seed with `npm run db:seed`
6. Start the app with `npm run dev`

## Environment

- `SQLITE_DB_PATH`: path to the SQLite file. For Railway, use a mounted volume such as `/data/ballot-app.sqlite`
- `CONTEST_START_AT`: ISO timestamp for the 30-day contest start
- `NEXT_PUBLIC_APP_URL`: canonical base URL for metadata and share links

## Deploying on Railway

1. Mount a persistent volume at `/data`
2. Set `SQLITE_DB_PATH=/data/ballot-app.sqlite`
3. Set `CONTEST_START_AT` and `NEXT_PUBLIC_APP_URL`
4. Run `npm run db:migrate`
5. Run `npm run db:seed` once before launch
6. Run `npm run build` and `npm run start`

## Seed file contract

Place the initial dataset at `data/ballot_propositions.csv` with these headers:

```csv
title,description,category,author_name
```

If `author_name` is blank, the importer uses `People for Change`. Unknown categories map to `Other`.
