import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import styles from "@/app/proposals/[id]/page.module.css";
import { CommentThread } from "@/components/CommentThread";
import { CopyLinkButton } from "@/components/CopyLinkButton";
import { VoteButton } from "@/components/VoteButton";
import { db } from "@/db/client";
import { getProposalDetail } from "@/db/queries";
import { COOKIE_NAME } from "@/lib/cookies";
import { formatRelativeTime } from "@/lib/time";

type ProposalPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: ProposalPageProps): Promise<Metadata> {
  const { id } = await params;
  const proposal = getProposalDetail(db, Number(id));
  if (!proposal) {
    return {
      title: "Proposal not found"
    };
  }

  return {
    title: `${proposal.title} | People for Change`,
    description: proposal.description,
    openGraph: {
      title: proposal.title,
      description: proposal.description,
      url: `/proposals/${proposal.id}`,
      images: [`/proposals/${proposal.id}/opengraph-image`]
    },
    twitter: {
      card: "summary_large_image",
      title: proposal.title,
      description: proposal.description
    }
  };
}

export default async function ProposalPage({ params }: ProposalPageProps) {
  const { id } = await params;
  const visitorId = (await cookies()).get(COOKIE_NAME)?.value ?? null;
  const proposal = getProposalDetail(db, Number(id), visitorId);

  if (!proposal) {
    notFound();
  }

  const url = `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/proposals/${proposal.id}`;

  return (
    <div className={styles.page}>
      <section className={`panel ${styles.hero}`}>
        <div className="meta-row">
          <span className="pill">{proposal.category}</span>
          <span className="pill">Posted {formatRelativeTime(proposal.createdAt)}</span>
          <span className="pill">By {proposal.authorName}</span>
          {proposal.isWinner ? <span className={`pill ${styles.winner}`}>Winner</span> : null}
        </div>
        <h1 className="section-title">{proposal.title}</h1>
        <p>{proposal.description}</p>
      </section>

      <section className={styles.body}>
        <div className={styles.content}>
          <section className={`panel ${styles.card}`}>
            <div className="meta-row">
              <VoteButton
                proposalId={proposal.id}
                initialVoteCount={proposal.voteCount}
                initialHasVoted={proposal.viewerHasVoted}
              />
              <span className="pill">{proposal.commentCount} comments</span>
              <CopyLinkButton url={url} />
            </div>
          </section>

          <section className={`panel ${styles.card}`}>
            <p className="eyebrow">Comments</p>
            <CommentThread proposalId={proposal.id} comments={proposal.comments} />
          </section>
        </div>

        <aside className={styles.sidebar}>
          <section className={`panel ${styles.card}`}>
            <p className="eyebrow">Why this page matters</p>
            <p>Proposal pages are meant to travel well in group chats and social feeds, with their own share card.</p>
          </section>
        </aside>
      </section>
    </div>
  );
}
