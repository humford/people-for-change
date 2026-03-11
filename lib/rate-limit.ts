import { and, desc, eq } from "drizzle-orm";

import type { AppDatabase } from "@/db/client";
import { comments, proposals } from "@/db/schema";

type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

function evaluateWindow(createdAt: string | null | undefined, windowMs: number, now = new Date()): RateLimitResult {
  if (!createdAt) {
    return { allowed: true, retryAfterSeconds: 0 };
  }

  const delta = now.getTime() - new Date(createdAt).getTime();
  if (delta >= windowMs) {
    return { allowed: true, retryAfterSeconds: 0 };
  }

  return {
    allowed: false,
    retryAfterSeconds: Math.ceil((windowMs - delta) / 1000)
  };
}

export function checkProposalRateLimit(database: AppDatabase, visitorId: string, now = new Date()) {
  const latest = database
    .select({ createdAt: proposals.createdAt })
    .from(proposals)
    .where(eq(proposals.visitorId, visitorId))
    .orderBy(desc(proposals.createdAt))
    .limit(1)
    .get();

  return evaluateWindow(latest?.createdAt, 60 * 60 * 1000, now);
}

export function checkCommentRateLimit(database: AppDatabase, visitorId: string, now = new Date()) {
  const latest = database
    .select({ createdAt: comments.createdAt })
    .from(comments)
    .where(eq(comments.visitorId, visitorId))
    .orderBy(desc(comments.createdAt))
    .limit(1)
    .get();

  return evaluateWindow(latest?.createdAt, 30 * 1000, now);
}

export function validateReplyParent(database: AppDatabase, proposalId: number, parentCommentId: number) {
  const parent = database
    .select({
      id: comments.id,
      parentCommentId: comments.parentCommentId
    })
    .from(comments)
    .where(and(eq(comments.id, parentCommentId), eq(comments.proposalId, proposalId)))
    .limit(1)
    .get();

  if (!parent) {
    return {
      ok: false,
      message: "Parent comment not found."
    };
  }

  if (parent.parentCommentId !== null) {
    return {
      ok: false,
      message: "Replies can only be attached to top-level comments."
    };
  }

  return {
    ok: true,
    message: ""
  };
}
