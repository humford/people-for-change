"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import styles from "@/components/comment-thread.module.css";
import type { CommentNode } from "@/lib/types";
import { formatRelativeTime } from "@/lib/time";

type CommentComposerProps = {
  proposalId: number;
  parentCommentId?: number;
  onCancel?: () => void;
};

function CommentComposer({ proposalId, parentCommentId, onCancel }: CommentComposerProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      setError(null);

      const payload = {
        authorName: String(formData.get("authorName") ?? ""),
        body: String(formData.get("body") ?? ""),
        parentCommentId
      };

      const response = await fetch(`/api/proposals/${proposalId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setError(result?.error ?? "Comment failed.");
        return;
      }

      onCancel?.();
      router.refresh();
    });
  }

  return (
    <form className={styles.composer} action={handleSubmit}>
      <input name="authorName" className="field" maxLength={100} placeholder="Anonymous" />
      <textarea
        name="body"
        className="textarea"
        placeholder={parentCommentId ? "Add a reply..." : "Say what you think..."}
        maxLength={1000}
        required
      />
      {error ? <p className={styles.error}>{error}</p> : null}
      <div className="meta-row">
        <button type="submit" className="button" disabled={isPending}>
          {isPending ? "Posting..." : parentCommentId ? "Reply" : "Post comment"}
        </button>
        {onCancel ? (
          <button type="button" className="button secondary" onClick={onCancel}>
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}

function CommentItem({ proposalId, comment }: { proposalId: number; comment: CommentNode }) {
  const [replyOpen, setReplyOpen] = useState(false);

  return (
    <article className={styles.comment}>
      <div className={styles.meta}>
        <span>{comment.authorName}</span>
        <span>{formatRelativeTime(comment.createdAt)}</span>
      </div>
      <p>{comment.body}</p>
      <button type="button" className={styles.replyButton} onClick={() => setReplyOpen((value) => !value)}>
        {replyOpen ? "Hide reply" : "Reply"}
      </button>
      {replyOpen ? (
        <CommentComposer proposalId={proposalId} parentCommentId={comment.id} onCancel={() => setReplyOpen(false)} />
      ) : null}
      {comment.replies.length ? (
        <div className={styles.replyList}>
          {comment.replies.map((reply) => (
            <article key={reply.id} className={styles.comment}>
              <div className={styles.meta}>
                <span>{reply.authorName}</span>
                <span>{formatRelativeTime(reply.createdAt)}</span>
              </div>
              <p>{reply.body}</p>
            </article>
          ))}
        </div>
      ) : null}
    </article>
  );
}

export function CommentThread({ proposalId, comments }: { proposalId: number; comments: CommentNode[] }) {
  return (
    <section className={styles.stack}>
      <CommentComposer proposalId={proposalId} />
      {comments.length ? (
        comments.map((comment) => <CommentItem key={comment.id} proposalId={proposalId} comment={comment} />)
      ) : (
        <div className="empty-state panel">No comments yet. Start the thread.</div>
      )}
    </section>
  );
}
