import { afterEach, describe, expect, it } from "vitest";

import { proposals, votes } from "@/db/schema";
import { ensureContestLocked } from "@/lib/contest";
import { createTestDb } from "@/tests/helpers/db";

describe("contest locking", () => {
  const fixtures: Array<ReturnType<typeof createTestDb>> = [];
  const originalContestStart = process.env.CONTEST_START_AT;

  afterEach(() => {
    process.env.CONTEST_START_AT = originalContestStart;
    while (fixtures.length) {
      fixtures.pop()?.cleanup();
    }
  });

  it("locks the earliest proposal when votes are tied", () => {
    process.env.CONTEST_START_AT = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString();
    const fixture = createTestDb();
    fixtures.push(fixture);

    fixture.db.insert(proposals).values([
      {
        id: 1,
        title: "First",
        description: "First",
        category: "Other",
        authorName: "Anonymous",
        visitorId: "seed",
        createdAt: "2026-01-01T00:00:00.000Z"
      },
      {
        id: 2,
        title: "Second",
        description: "Second",
        category: "Other",
        authorName: "Anonymous",
        visitorId: "seed",
        createdAt: "2026-01-02T00:00:00.000Z"
      }
    ]).run();

    fixture.db.insert(votes).values([
      { proposalId: 1, voterCookie: "a", createdAt: new Date().toISOString() },
      { proposalId: 1, voterCookie: "b", createdAt: new Date().toISOString() },
      { proposalId: 2, voterCookie: "c", createdAt: new Date().toISOString() },
      { proposalId: 2, voterCookie: "d", createdAt: new Date().toISOString() }
    ]).run();

    const locked = ensureContestLocked(fixture.db, new Date());
    expect(locked?.winnerProposalId).toBe(1);
  });
});
