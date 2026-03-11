"use client";

import { useState, useTransition } from "react";

import styles from "@/components/vote-button.module.css";

type VoteButtonProps = {
  proposalId: number;
  initialVoteCount: number;
  initialHasVoted: boolean;
};

type VoteResponse = {
  voteCount: number;
  viewerHasVoted: boolean;
};

export function VoteButton({
  proposalId,
  initialVoteCount,
  initialHasVoted
}: VoteButtonProps) {
  const [voteCount, setVoteCount] = useState(initialVoteCount);
  const [hasVoted, setHasVoted] = useState(initialHasVoted);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    const previousHasVoted = hasVoted;
    const previousCount = voteCount;
    const nextHasVoted = !hasVoted;
    const nextCount = voteCount + (nextHasVoted ? 1 : -1);

    setError(null);
    setHasVoted(nextHasVoted);
    setVoteCount(nextCount);

    startTransition(async () => {
      const response = await fetch(`/api/proposals/${proposalId}/vote`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        }
      });

      if (!response.ok) {
        setHasVoted(previousHasVoted);
        setVoteCount(previousCount);
        setError("Vote update failed. Refresh and try again.");
        return;
      }

      const payload = (await response.json()) as VoteResponse;
      setHasVoted(payload.viewerHasVoted);
      setVoteCount(payload.voteCount);
    });
  }

  return (
    <div>
      <button
        type="button"
        className={`${styles.button} ${hasVoted ? styles.active : ""}`.trim()}
        onClick={handleClick}
        disabled={isPending}
        aria-pressed={hasVoted}
      >
        <span aria-hidden="true">{hasVoted ? "★" : "☆"}</span>
        <span>{hasVoted ? "Voted" : "Vote up"}</span>
        <span>{voteCount}</span>
      </button>
      {error ? <p className={styles.error}>{error}</p> : null}
    </div>
  );
}
