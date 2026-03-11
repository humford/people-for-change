import type { Category } from "@/lib/categories";

export type ProposalSummary = {
  id: number;
  title: string;
  descriptionPreview: string;
  category: Category;
  authorName: string;
  createdAt: string;
  voteCount: number;
  commentCount: number;
  viewerHasVoted: boolean;
  isWinner: boolean;
};

export type CommentNode = {
  id: number;
  proposalId: number;
  parentCommentId: number | null;
  authorName: string;
  body: string;
  createdAt: string;
  replies: CommentNode[];
};

export type ProposalDetail = ProposalSummary & {
  description: string;
  comments: CommentNode[];
};

export type MetaPayload = {
  contestStartAt: string;
  contestEndAt: string;
  now: string;
  winnerLocked: boolean;
  winnerProposalId: number | null;
  totalProposals: number;
  totalVotes: number;
};
