"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";
import { getToken } from "@/utils/helper/localStorage";
import {
  addBookmark,
  checkBookmark,
  removeBookmark,
} from "@/utils/services/reader.services";

export default function BookmarkButton({ newsId, className = "" }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!newsId || !getToken()) return;
    checkBookmark(newsId)
      .then(setSaved)
      .catch(() => {});
  }, [newsId]);

  const toggle = async () => {
    if (!getToken()) {
      router.push("/login");
      return;
    }
    setBusy(true);
    try {
      if (saved) {
        await removeBookmark(newsId);
        setSaved(false);
      } else {
        await addBookmark(newsId);
        setSaved(true);
      }
    } catch {
      // Ignore transient errors
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      disabled={busy}
      onClick={toggle}
      aria-label={saved ? "Remove from saved articles" : "Save article"}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors ${
        saved
          ? "bg-brand text-white border-brand"
          : "border-[var(--color-rule)] bg-[var(--color-paper-card)] hover:border-brand text-[var(--color-ink)]"
      } ${className}`}
    >
      <Bookmark className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`} />
      {saved ? "Saved" : "Save"}
    </button>
  );
}
