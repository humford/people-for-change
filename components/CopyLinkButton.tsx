"use client";

import { useState, useTransition } from "react";

import styles from "@/components/copy-link-button.module.css";

export function CopyLinkButton({ url }: { url: string }) {
  const [label, setLabel] = useState("Copy link");
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      try {
        await navigator.clipboard.writeText(url);
        setLabel("Copied");
        window.setTimeout(() => setLabel("Copy link"), 1500);
      } catch {
        setLabel("Copy failed");
      }
    });
  }

  return (
    <button type="button" className={styles.button} onClick={handleClick} disabled={isPending}>
      {label}
    </button>
  );
}
