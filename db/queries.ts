import { and, asc, desc, eq, like, or, sql } from "drizzle-orm";

import type { AppDatabase } from "@/db/client";
import { comments, proposals, votes } from "@/db/schema";
import { coerceCategory } from "@/lib/categories";
import { ensureContestLocked, getContestWindow, getLockedWinner } from "@/lib/contest";
import { checkCommentRateLimit, checkProposalRateLimit, validateReplyParent } from "@/lib/rate-limit";
import type { CommentInput, ProposalInput, ProposalListParams } from "@/lib/validation";
import type { CommentNode, MetaPayload, ProposalDetail, ProposalSummary } from "@/lib/types";
import { truncateText } from "@/lib/time";

function buildProposalOrder(sort: ProposalListParams["sort"]) {
  if (sort === "newest") {
    return [desc(proposals.createdAt), desc(proposals.id)];
  }

  if (sort === "comments") {
    return [
      desc(sql`count(distinct ${comments.id})`),
      desc(sql`count(distinct ${votes.voterCookie})`),
      desc(proposals.createdAt)
    ];
  }

  return [desc(sql`count(distinct ${votes.voterCookie})`), desc(proposals.createdAt)];
}

function getProposalBaseWhere(params: ProposalListParams) {
  const clauses = [];

  if (params.category && params.category !== "All") {
    clauses.push(eq(proposals.category, coerceCategory(params.category)));
  }

  const search = params.search?.trim();
  if (search) {
    const pattern = `%${search}%`;
    clauses.push(or(like(proposals.title, pattern), like(proposals.description, pattern)));
  }

  return clauses.length ? and(...clauses) : undefined;
}

function mapSummaryRow(
  row: {
    id: number;
    title: string;
    description: string;
    category: string;
    authorName: string;
    createdAt: string;
    voteCount: number;
    commentCount: number;
    viewerHasVoted: number;
  },
  winnerProposalId: number | null
): ProposalSummary {
  return {
    id: row.id,
    title: row.title,
    descriptionPreview: truncateText(row.description, 170),
    category: coerceCategory(row.category),
    authorName: row.authorName,
    createdAt: row.createdAt,
    voteCount: row.voteCount,
    commentCount: row.commentCount,
    viewerHasVoted: Boolean(row.viewerHasVoted),
    isWinner: winnerProposalId === row.id
  };
}

export function listProposals(database: AppDatabase, params: ProposalListParams, visitorId?: string | null) {
  ensureContestLocked(database);
  const winnerProposalId = getLockedWinner(database)?.winnerProposalId ?? null;

  const rows = database
    .select({
      id: proposals.id,
      title: proposals.title,
      description: proposals.description,
      category: proposals.category,
      authorName: proposals.authorName,
      createdAt: proposals.createdAt,
      voteCount: sql<number>`count(distinct ${votes.voterCookie})`,
      commentCount: sql<number>`count(distinct ${comments.id})`,
      viewerHasVoted: visitorId
        ? sql<number>`max(case when ${votes.voterCookie} = ${visitorId} then 1 else 0 end)`
        : sql<number>`0`
    })
    .from(proposals)
    .leftJoin(votes, eq(votes.proposalId, proposals.id))
    .leftJoin(comments, eq(comments.proposalId, proposals.id))
    .where(getProposalBaseWhere(params))
    .groupBy(proposals.id)
    .orderBy(...buildProposalOrder(params.sort))
    .all();

  return rows.map((row) => mapSummaryRow(row, winnerProposalId));
}

export function getProposalSummaryById(database: AppDatabase, proposalId: number, visitorId?: string | null) {
  ensureContestLocked(database);
  const winnerProposalId = getLockedWinner(database)?.winnerProposalId ?? null;

  const row = database
    .select({
      id: proposals.id,
      title: proposals.title,
      description: proposals.description,
      category: proposals.category,
      authorName: proposals.authorName,
      createdAt: proposals.createdAt,
      voteCount: sql<number>`count(distinct ${votes.voterCookie})`,
      commentCount: sql<number>`count(distinct ${comments.id})`,
      viewerHasVoted: visitorId
        ? sql<number>`max(case when ${votes.voterCookie} = ${visitorId} then 1 else 0 end)`
        : sql<number>`0`
    })
    .from(proposals)
    .leftJoin(votes, eq(votes.proposalId, proposals.id))
    .leftJoin(comments, eq(comments.proposalId, proposals.id))
    .where(eq(proposals.id, proposalId))
    .groupBy(proposals.id)
    .limit(1)
    .get();

  if (!row) {
    return null;
  }

  return mapSummaryRow(row, winnerProposalId);
}

function buildCommentTree(
  rows: Array<{
    id: number;
    proposalId: number;
    parentCommentId: number | null;
    authorName: string;
    body: string;
    createdAt: string;
  }>
) {
  const parents = rows
    .filter((row) => row.parentCommentId === null)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));

  const repliesByParent = new Map<number, CommentNode[]>();
  rows
    .filter((row) => row.parentCommentId !== null)
    .sort((left, right) => left.createdAt.localeCompare(right.createdAt))
    .forEach((row) => {
      const reply = {
        ...row,
        replies: []
      };

      const siblings = repliesByParent.get(row.parentCommentId as number) ?? [];
      siblings.push(reply);
      repliesByParent.set(row.parentCommentId as number, siblings);
    });

  return parents.map((row) => ({
    ...row,
    replies: repliesByParent.get(row.id) ?? []
  }));
}

export function getProposalDetail(database: AppDatabase, proposalId: number, visitorId?: string | null): ProposalDetail | null {
  const summary = getProposalSummaryById(database, proposalId, visitorId);
  if (!summary) {
    return null;
  }

  const commentRows = database
    .select({
      id: comments.id,
      proposalId: comments.proposalId,
      parentCommentId: comments.parentCommentId,
      authorName: comments.authorName,
      body: comments.body,
      createdAt: comments.createdAt
    })
    .from(comments)
    .where(eq(comments.proposalId, proposalId))
    .orderBy(desc(comments.createdAt), desc(comments.id))
    .all();

  return {
    ...summary,
    description: database
      .select({ description: proposals.description })
      .from(proposals)
      .where(eq(proposals.id, proposalId))
      .limit(1)
      .get()!.description,
    comments: buildCommentTree(commentRows)
  };
}

export function createProposal(database: AppDatabase, visitorId: string, input: ProposalInput) {
  const limit = checkProposalRateLimit(database, visitorId);
  if (!limit.allowed) {
    return {
      ok: false as const,
      status: 429,
      error: `You can only submit one proposal per hour. Try again in ${limit.retryAfterSeconds} seconds.`
    };
  }

  const inserted = database
    .insert(proposals)
    .values({
      title: input.title,
      description: input.description,
      category: input.category,
      authorName: input.authorName,
      visitorId
    })
    .returning({ id: proposals.id })
    .get();

  return {
    ok: true as const,
    proposal: getProposalDetail(database, inserted.id, visitorId)!
  };
}

function getVoteState(database: AppDatabase, proposalId: number, visitorId: string) {
  const row = database
    .select({
      voteCount: sql<number>`count(distinct ${votes.voterCookie})`,
      viewerHasVoted: sql<number>`max(case when ${votes.voterCookie} = ${visitorId} then 1 else 0 end)`
    })
    .from(proposals)
    .leftJoin(votes, eq(votes.proposalId, proposals.id))
    .where(eq(proposals.id, proposalId))
    .groupBy(proposals.id)
    .limit(1)
    .get();

  if (!row) {
    return null;
  }

  return {
    proposalId,
    voteCount: row.voteCount,
    viewerHasVoted: Boolean(row.viewerHasVoted),
    winnerLocked: Boolean(getLockedWinner(database))
  };
}

export function toggleVote(database: AppDatabase, proposalId: number, visitorId: string) {
  ensureContestLocked(database);
  const existing = database
    .select({ proposalId: votes.proposalId })
    .from(votes)
    .where(and(eq(votes.proposalId, proposalId), eq(votes.voterCookie, visitorId)))
    .limit(1)
    .get();

  if (!database.select({ id: proposals.id }).from(proposals).where(eq(proposals.id, proposalId)).limit(1).get()) {
    return null;
  }

  if (existing) {
    database.delete(votes).where(and(eq(votes.proposalId, proposalId), eq(votes.voterCookie, visitorId))).run();
  } else {
    database.insert(votes).values({ proposalId, voterCookie: visitorId }).run();
  }

  return getVoteState(database, proposalId, visitorId);
}

export function removeVote(database: AppDatabase, proposalId: number, visitorId: string) {
  ensureContestLocked(database);
  if (!database.select({ id: proposals.id }).from(proposals).where(eq(proposals.id, proposalId)).limit(1).get()) {
    return null;
  }

  database.delete(votes).where(and(eq(votes.proposalId, proposalId), eq(votes.voterCookie, visitorId))).run();
  return getVoteState(database, proposalId, visitorId);
}

export function addComment(database: AppDatabase, proposalId: number, visitorId: string, input: CommentInput) {
  const proposal = database.select({ id: proposals.id }).from(proposals).where(eq(proposals.id, proposalId)).limit(1).get();
  if (!proposal) {
    return {
      ok: false as const,
      status: 404,
      error: "Proposal not found."
    };
  }

  const limit = checkCommentRateLimit(database, visitorId);
  if (!limit.allowed) {
    return {
      ok: false as const,
      status: 429,
      error: `You can only comment every 30 seconds. Try again in ${limit.retryAfterSeconds} seconds.`
    };
  }

  if (input.parentCommentId) {
    const parentValidation = validateReplyParent(database, proposalId, input.parentCommentId);
    if (!parentValidation.ok) {
      return {
        ok: false as const,
        status: 400,
        error: parentValidation.message
      };
    }
  }

  const inserted = database
    .insert(comments)
    .values({
      proposalId,
      parentCommentId: input.parentCommentId ?? null,
      authorName: input.authorName,
      body: input.body,
      visitorId
    })
    .returning({
      id: comments.id,
      proposalId: comments.proposalId,
      parentCommentId: comments.parentCommentId,
      authorName: comments.authorName,
      body: comments.body,
      createdAt: comments.createdAt
    })
    .get();

  return {
    ok: true as const,
    comment: {
      ...inserted,
      replies: []
    } satisfies CommentNode
  };
}

export function getMetaPayload(database: AppDatabase, now = new Date()): MetaPayload {
  const locked = ensureContestLocked(database, now);
  const { contestStartAt, contestEndAt } = getContestWindow(now);

  const totals = database
    .select({
      totalProposals: sql<number>`count(distinct ${proposals.id})`,
      totalVotes: sql<number>`count(distinct ${votes.proposalId} || ':' || ${votes.voterCookie})`
    })
    .from(proposals)
    .leftJoin(votes, eq(votes.proposalId, proposals.id))
    .get();

  return {
    contestStartAt,
    contestEndAt,
    now: now.toISOString(),
    winnerLocked: Boolean(locked),
    winnerProposalId: locked?.winnerProposalId ?? null,
    totalProposals: totals?.totalProposals ?? 0,
    totalVotes: totals?.totalVotes ?? 0
  };
}
