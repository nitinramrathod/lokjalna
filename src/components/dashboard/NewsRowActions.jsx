"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Edit2,
  ExternalLink,
  MoreVertical,
  PauseCircle,
  Radio,
  Star,
  Trash2,
} from "lucide-react";
import { getArticleUrl } from "@/components/news/NewsCard";

export default function NewsRowActions({
  item,
  editHref,
  isEditorial = false,
  onToggleStatus,
  onToggleBreaking,
  onToggleFeatured,
  onDelete,
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div ref={menuRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-label="Open row actions"
        aria-expanded={open}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rule bg-paper text-ink-secondary hover:border-brand hover:text-brand transition-colors"
      >
        <MoreVertical className="h-4 w-4" />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-1.5 w-56 rounded-xl border border-rule bg-paper-card p-1.5 shadow-xl">
          <Link
            href={editHref}
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink hover:bg-paper-subtle"
          >
            <Edit2 className="h-3.5 w-3.5 text-ink-muted" />
            Edit Story
          </Link>

          <Link
            href={getArticleUrl(item)}
            target="_blank"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink hover:bg-paper-subtle"
          >
            <ExternalLink className="h-3.5 w-3.5 text-ink-muted" />
            View on Site
          </Link>

          {isEditorial && (
            <>
              <div className="my-1 border-t border-rule/70" />

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onToggleStatus?.(item._id, item.status);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink hover:bg-paper-subtle"
              >
                {item.status === "active" ? (
                  <>
                    <PauseCircle className="h-3.5 w-3.5 text-amber-600" />
                    Deactivate Story
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Publish Story
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onToggleBreaking?.(item._id, !item.isBreaking);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink hover:bg-paper-subtle"
              >
                <Radio
                  className={`h-3.5 w-3.5 ${
                    item.isBreaking ? "text-brand" : "text-ink-muted"
                  }`}
                />
                {item.isBreaking
                  ? "Remove from Breaking Ticker"
                  : "Add to Breaking Ticker"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onToggleFeatured?.(item._id, !item.isFeatured);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink hover:bg-paper-subtle"
              >
                <Star
                  className={`h-3.5 w-3.5 ${
                    item.isFeatured ? "text-amber-500 fill-amber-500" : "text-ink-muted"
                  }`}
                />
                {item.isFeatured ? "Remove from Hero" : "Feature on Hero"}
              </button>

              <div className="my-1 border-t border-rule/70" />

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  if (window.confirm("Delete this story permanently?")) {
                    onDelete?.(item._id);
                  }
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Story
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
