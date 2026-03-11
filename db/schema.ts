import { sql } from "drizzle-orm";
import { type AnySQLiteColumn, index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

import type { Category } from "@/lib/categories";

const nowExpression = sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`;

export const proposals = sqliteTable(
  "proposals",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    title: text("title").notNull(),
    description: text("description").notNull(),
    category: text("category").$type<Category>().notNull(),
    authorName: text("author_name").notNull().default("Anonymous"),
    visitorId: text("visitor_id").notNull(),
    createdAt: text("created_at").notNull().default(nowExpression)
  },
  (table) => ({
    categoryCreatedAtIdx: index("proposals_category_created_at_idx").on(table.category, table.createdAt)
  })
);

export const votes = sqliteTable(
  "votes",
  {
    proposalId: integer("proposal_id")
      .notNull()
      .references(() => proposals.id, { onDelete: "cascade" }),
    voterCookie: text("voter_cookie").notNull(),
    createdAt: text("created_at").notNull().default(nowExpression)
  },
  (table) => ({
    pk: primaryKey({ columns: [table.proposalId, table.voterCookie] }),
    proposalIdx: index("votes_proposal_idx").on(table.proposalId)
  })
);

export const comments = sqliteTable(
  "comments",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    proposalId: integer("proposal_id")
      .notNull()
      .references(() => proposals.id, { onDelete: "cascade" }),
    parentCommentId: integer("parent_comment_id").references((): AnySQLiteColumn => comments.id, {
      onDelete: "cascade"
    }),
    authorName: text("author_name").notNull().default("Anonymous"),
    body: text("body").notNull(),
    visitorId: text("visitor_id").notNull(),
    createdAt: text("created_at").notNull().default(nowExpression)
  },
  (table) => ({
    proposalCreatedAtIdx: index("comments_proposal_created_at_idx").on(table.proposalId, table.createdAt),
    parentCreatedAtIdx: index("comments_parent_created_at_idx").on(table.parentCommentId, table.createdAt)
  })
);

export const contestResults = sqliteTable("contest_results", {
  contestKey: text("contest_key").primaryKey(),
  winnerProposalId: integer("winner_proposal_id")
    .notNull()
    .references(() => proposals.id),
  voteCountAtLock: integer("vote_count_at_lock").notNull(),
  lockedAt: text("locked_at").notNull(),
  contestEndAt: text("contest_end_at").notNull()
});
