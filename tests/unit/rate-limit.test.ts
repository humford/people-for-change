import { afterEach, describe, expect, it } from "vitest";

import { proposals, comments } from "@/db/schema";
import { checkCommentRateLimit, checkProposalRateLimit } from "@/lib/rate-limit";
import { createTestDb } from "@/tests/helpers/db";

describe("rate limits", () => {
  const fixtures: Array<ReturnType<typeof createTestDb>> = [];

  afterEach(() => {
    while (fixtures.length) {
      fixtures.pop()?.cleanup();
    }
  });

  it("blocks a second proposal within an hour", () => {
    const fixture = createTestDb();
    fixtures.push(fixture);

    fixture.db.insert(proposals).values({
      title: "A",
      description: "B",
      category: "Other",
      authorName: "Anonymous",
      visitorId: "visitor-1",
      createdAt: new Date().toISOString()
    }).run();

    const result = checkProposalRateLimit(fixture.db, "visitor-1");
    expect(result.allowed).toBe(false);
  });

  it("allows a comment after the cooldown expires", () => {
    const fixture = createTestDb();
    fixtures.push(fixture);

    fixture.db.insert(proposals).values({
      title: "A",
      description: "B",
      category: "Other",
      authorName: "Anonymous",
      visitorId: "visitor-1",
      createdAt: new Date().toISOString()
    }).run();

    fixture.db.insert(comments).values({
      proposalId: 1,
      parentCommentId: null,
      authorName: "Anonymous",
      body: "First",
      visitorId: "visitor-1",
      createdAt: new Date(Date.now() - 31_000).toISOString()
    }).run();

    const result = checkCommentRateLimit(fixture.db, "visitor-1");
    expect(result.allowed).toBe(true);
  });
});
