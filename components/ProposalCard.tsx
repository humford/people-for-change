import Link from "next/link";

import styles from "@/components/proposal-card.module.css";
import { VoteButton } from "@/components/VoteButton";
import type { ProposalSummary } from "@/lib/types";
import { formatRelativeTime } from "@/lib/time";

export function ProposalCard({ proposal }: { proposal: ProposalSummary }) {
  return (
    <article className={styles.card}>
      <div className={styles.head}>
        <div className="stack">
          <div className="meta-row">
            <span className="pill">{proposal.category}</span>
            {proposal.isWinner ? <span className={`pill ${styles.winner}`}>Winner</span> : null}
          </div>
          <div>
            <h2 className={styles.title}>
              <Link href={`/proposals/${proposal.id}`}>{proposal.title}</Link>
            </h2>
            <p className={styles.description}>{proposal.descriptionPreview}</p>
          </div>
        </div>
      </div>
      <div className={styles.footer}>
        <div className={styles.stats}>
          <span className="pill">{proposal.commentCount} comments</span>
          <span className="pill">Posted {formatRelativeTime(proposal.createdAt)}</span>
          <span className="pill">By {proposal.authorName}</span>
        </div>
        <VoteButton
          proposalId={proposal.id}
          initialVoteCount={proposal.voteCount}
          initialHasVoted={proposal.viewerHasVoted}
        />
      </div>
    </article>
  );
}
