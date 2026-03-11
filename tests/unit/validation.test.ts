import { describe, expect, it } from "vitest";

import { commentSchema, proposalSchema } from "@/lib/validation";

describe("validation", () => {
  it("trims proposal fields and defaults author name", () => {
    const result = proposalSchema.parse({
      title: "  Fix housing permits  ",
      description: "  Streamline approvals statewide. ",
      category: "Housing",
      authorName: " "
    });

    expect(result).toEqual({
      title: "Fix housing permits",
      description: "Streamline approvals statewide.",
      category: "Housing",
      authorName: "Anonymous"
    });
  });

  it("rejects blank comments", () => {
    const result = commentSchema.safeParse({
      body: "   ",
      authorName: "",
      parentCommentId: undefined
    });

    expect(result.success).toBe(false);
  });
});
