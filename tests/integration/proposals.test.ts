import { afterEach, describe, expect, it } from "vitest";

import { createTestDb } from "@/tests/helpers/db";
import { addComment, createProposal, removeVote, toggleVote } from "@/db/queries";

describe("proposal flows", () => {
  const fixtures: Array<ReturnType<typeof createTestDb>> = [];

  afterEach(() => {
    while (fixtures.length) {
      fixtures.pop()?.cleanup();
    }
  });

  it("creates a proposal and then enforces the hourly limit", () => {
    const fixture = createTestDb();
    fixtures.push(fixture);

    const first = createProposal(fixture.db, "visitor-1", {
      title: "Elect more transit commissioners",
      description: "A statewide reform pitch.",
      category: "Transportation",
      authorName: "Anonymous"
    });
    const second = createProposal(fixture.db, "visitor-1", {
      title: "Second idea",
      description: "Should be rate limited.",
      category: "Other",
      authorName: "Anonymous"
    });

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(false);
    if (!first.ok) {
      return;
    }

    expect(first.proposal.id).toBe(1);
  });

  it("toggles votes and removes them idempotently", () => {
    const fixture = createTestDb();
    fixtures.push(fixture);

    const created = createProposal(fixture.db, "visitor-1", {
      title: "Cleaner water bonds",
      description: "Fund watershed resilience.",
      category: "Water/Agriculture",
      authorName: "Anonymous"
    });

    expect(created.ok).toBe(true);
    if (!created.ok) {
      return;
    }

    const firstVote = toggleVote(fixture.db, created.proposal.id, "visitor-2");
    const secondVote = toggleVote(fixture.db, created.proposal.id, "visitor-2");
    const removed = removeVote(fixture.db, created.proposal.id, "visitor-2");

    expect(firstVote?.viewerHasVoted).toBe(true);
    expect(firstVote?.voteCount).toBe(1);
    expect(secondVote?.viewerHasVoted).toBe(false);
    expect(secondVote?.voteCount).toBe(0);
    expect(removed?.viewerHasVoted).toBe(false);
  });

  it("rejects replies to replies", () => {
    const fixture = createTestDb();
    fixtures.push(fixture);

    const created = createProposal(fixture.db, "visitor-1", {
      title: "Universal civics curriculum",
      description: "Teach how propositions work.",
      category: "Education",
      authorName: "Anonymous"
    });
    expect(created.ok).toBe(true);
    if (!created.ok) {
      return;
    }

    const topLevel = addComment(fixture.db, created.proposal.id, "visitor-2", {
      body: "Strong idea",
      authorName: "Alex"
    });
    expect(topLevel.ok).toBe(true);
    if (!topLevel.ok) {
      return;
    }

    const reply = addComment(fixture.db, created.proposal.id, "visitor-3", {
      body: "Reply",
      authorName: "Blair",
      parentCommentId: topLevel.comment.id
    });
    expect(reply.ok).toBe(true);
    if (!reply.ok) {
      return;
    }

    const invalidReply = addComment(fixture.db, created.proposal.id, "visitor-4", {
      body: "Nested reply",
      authorName: "Casey",
      parentCommentId: reply.comment.id
    });

    expect(invalidReply.ok).toBe(false);
    if (!invalidReply.ok) {
      expect(invalidReply.status).toBe(400);
    }
  });
});
