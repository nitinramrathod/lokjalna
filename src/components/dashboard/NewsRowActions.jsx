"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import ConfirmModal from "@/components/ui/ConfirmModal";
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
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  const toggleMenu = () => {
    if (!open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const menuWidth = 240;
      const estimatedHeight = 250;
      const openUpward = rect.bottom + estimatedHeight > window.innerHeight - 12;
      setCoords({
        top: openUpward ? Math.max(12, rect.top - estimatedHeight) : rect.bottom + 6,
        left: Math.max(12, rect.right - menuWidth),
      });
    }
    setOpen((p) => !p);
  };

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    const handleScrollOrResize = () => setOpen(false);
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [open]);

  const menuContent = open ? (
    <div
      ref={menuRef}
      style={{ top: `${coords.top}px`, left: `${coords.left}px` }}
      className="fixed z-[100] w-60 rounded-xl border border-rule bg-paper-card p-1.5 text-left shadow-xl"
    >
      <Link
        href={editHref}
        onClick={() => setOpen(false)}
        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-ink hover:bg-paper-subtle"
      >
        <Edit2 className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
        <span>Edit Story</span>
      </Link>

      <Link
        href={getArticleUrl(item)}
        target="_blank"
        onClick={() => setOpen(false)}
        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-ink hover:bg-paper-subtle"
      >
        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
        <span>View on Site</span>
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
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-ink hover:bg-paper-subtle"
          >
            {item.status === "active" ? (
              <>
                <PauseCircle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                <span>Deactivate Story</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>Publish Story</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onToggleBreaking?.(item._id, !item.isBreaking);
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-ink hover:bg-paper-subtle"
          >
            <Radio
              className={`h-3.5 w-3.5 shrink-0 ${
                item.isBreaking ? "text-brand" : "text-ink-muted"
              }`}
            />
            <span>
              {item.isBreaking
                ? "Remove from Breaking Ticker"
                : "Add to Breaking Ticker"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onToggleFeatured?.(item._id, !item.isFeatured);
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-ink hover:bg-paper-subtle"
          >
            <Star
              className={`h-3.5 w-3.5 shrink-0 ${
                item.isFeatured ? "text-amber-500 fill-amber-500" : "text-ink-muted"
              }`}
            />
            <span>
              {item.isFeatured ? "Remove from Hero" : "Feature on Hero"}
            </span>
          </button>

          <div className="my-1 border-t border-rule/70" />

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setConfirmDeleteOpen(true);
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
          >
            <Trash2 className="h-3.5 w-3.5 shrink-0" />
            <span>Delete Story</span>
          </button>
        </>
      )}
    </div>
  ) : null;

  return (
    <div className="relative inline-block text-left">
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleMenu}
        aria-label="Open row actions"
        aria-expanded={open}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rule bg-paper text-ink-secondary hover:border-brand hover:text-brand transition-colors"
      >
        <MoreVertical className="h-4 w-4" />
      </button>

      {typeof document !== "undefined" && menuContent
        ? createPortal(menuContent, document.body)
        : null}

      <ConfirmModal
        open={confirmDeleteOpen}
        title="Delete Story"
        message="Are you sure you want to delete this story permanently? This action cannot be undone."
        confirmLabel="Delete Story"
        onConfirm={() => {
          setConfirmDeleteOpen(false);
          onDelete?.(item._id);
        }}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
