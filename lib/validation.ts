import { z } from "zod";

import { categories } from "@/lib/categories";

const trimmedString = (max: number) =>
  z
    .string()
    .transform((value) => value.trim())
    .pipe(z.string().min(1).max(max));

const optionalName = z
  .string()
  .optional()
  .transform((value) => value?.trim() || "Anonymous")
  .pipe(z.string().max(100));

export const proposalSchema = z.object({
  title: trimmedString(100),
  description: trimmedString(500),
  category: z.enum(categories),
  authorName: optionalName
});

export const commentSchema = z.object({
  body: trimmedString(1000),
  authorName: optionalName,
  parentCommentId: z.number().int().positive().optional()
});

export const listProposalParamsSchema = z.object({
  sort: z.enum(["votes", "newest", "comments"]).default("votes"),
  category: z.string().optional(),
  search: z.string().optional()
});

export type ProposalInput = z.infer<typeof proposalSchema>;
export type CommentInput = z.infer<typeof commentSchema>;
export type ProposalListParams = z.infer<typeof listProposalParamsSchema>;
