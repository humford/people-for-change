"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import styles from "@/components/submit-proposal-form.module.css";
import { categories } from "@/lib/categories";

export function SubmitProposalForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      setError(null);

      const payload = {
        title: String(formData.get("title") ?? ""),
        description: String(formData.get("description") ?? ""),
        category: String(formData.get("category") ?? ""),
        authorName: String(formData.get("authorName") ?? "")
      };

      const response = await fetch("/api/proposals", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setError(result?.error ?? "Proposal submission failed.");
        return;
      }

      router.push(`/proposals/${result.id ?? result.proposal?.id}`);
      router.refresh();
    });
  }

  return (
    <form
      className={`panel ${styles.form}`}
      action={handleSubmit}
    >
      <div className={styles.row}>
        <label htmlFor="title">Title</label>
        <input id="title" name="title" className="field" maxLength={100} required />
        <p className={styles.hint}>Keep it sharp. 100 characters max.</p>
      </div>

      <div className={styles.row}>
        <label htmlFor="description">Description</label>
        <textarea id="description" name="description" className="textarea" maxLength={500} required />
        <p className={styles.hint}>What change do you want and why?</p>
      </div>

      <div className={styles.row}>
        <label htmlFor="category">Category</label>
        <select id="category" name="category" className="select" defaultValue={categories[0]}>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.row}>
        <label htmlFor="authorName">Name</label>
        <input id="authorName" name="authorName" className="field" maxLength={100} placeholder="Anonymous" />
        <p className={styles.hint}>Optional. Leave blank if you want to stay anonymous.</p>
      </div>

      {error ? <p className={styles.error}>{error}</p> : null}

      <button type="submit" className="button gold" disabled={isPending}>
        {isPending ? "Submitting..." : "Submit proposal"}
      </button>
    </form>
  );
}
