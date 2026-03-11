import { asc, desc, eq, sql } from "drizzle-orm";

import { type AppDatabase } from "@/db/client";
import { contestResults, proposals, votes } from "@/db/schema";

const CONTEST_KEY = "default";
const CONTEST_DURATION_DAYS = 30;

export function getContestWindow(now = new Date()) {
  const configuredStart = process.env.CONTEST_START_AT ? new Date(process.env.CONTEST_START_AT) : now;
  const startAt = Number.isNaN(configuredStart.getTime()) ? now : configuredStart;
  const endAt = new Date(startAt.getTime() + CONTEST_DURATION_DAYS * 24 * 60 * 60 * 1000);

  return {
    contestStartAt: startAt.toISOString(),
    contestEndAt: endAt.toISOString(),
    winnerLocked: now >= endAt
  };
}

export function getLockedWinner(database: AppDatabase) {
  return database
    .select({
      winnerProposalId: contestResults.winnerProposalId,
      voteCountAtLock: contestResults.voteCountAtLock,
      lockedAt: contestResults.lockedAt,
      contestEndAt: contestResults.contestEndAt
    })
    .from(contestResults)
    .where(eq(contestResults.contestKey, CONTEST_KEY))
    .limit(1)
    .get();
}

export function ensureContestLocked(database: AppDatabase, now = new Date()) {
  const { contestEndAt } = getContestWindow(now);
  if (now < new Date(contestEndAt)) {
    return getLockedWinner(database) ?? null;
  }

  const existing = getLockedWinner(database);
  if (existing) {
    return existing;
  }

  const winner = database
    .select({
      proposalId: proposals.id,
      voteCount: sql<number>`count(${votes.voterCookie})`,
      createdAt: proposals.createdAt
    })
    .from(proposals)
    .leftJoin(votes, eq(votes.proposalId, proposals.id))
    .groupBy(proposals.id)
    .orderBy(desc(sql`count(${votes.voterCookie})`), asc(proposals.createdAt), asc(proposals.id))
    .limit(1)
    .get();

  if (!winner) {
    return null;
  }

  database
    .insert(contestResults)
    .values({
      contestKey: CONTEST_KEY,
      winnerProposalId: winner.proposalId,
      voteCountAtLock: winner.voteCount,
      lockedAt: now.toISOString(),
      contestEndAt
    })
    .run();

  return getLockedWinner(database) ?? null;
}
