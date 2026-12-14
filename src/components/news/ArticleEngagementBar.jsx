"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, Heart } from "lucide-react";
import AuthModal from "@/components/auth/AuthModal";
import { getToken } from "@/utils/helper/localStorage";
import {
  addBookmark,
  checkBookmark,
  getLikeStatus,
  likeArticle,
  removeBookmark,
  unlikeArticle,
} from "@/utils/services/reader.services";

function AnimatedCount({ count }) {
  return (
    <span className="relative inline-flex h-4 min-w-[1ch] items-center justify-center overflow-hidden tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={count}
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -10, opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="inline-block"
        >
          {count}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function ArticleEngagementBar({
  newsId,
  initialLikes = 0,
  initialBookmarks = 0,
}) {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(initialLikes);
  const [likeBusy, setLikeBusy] = useState(false);
  const [likeBurst, setLikeBurst] = useState(false);

  const [saved, setSaved] = useState(false);
  const [saveCount, setSaveCount] = useState(initialBookmarks);
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveBurst, setSaveBurst] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null); // 'like' | 'save' | null

  useEffect(() => {
    if (!newsId) return;
    getLikeStatus(newsId)
      .then((res) => {
        setLiked(res.liked);
        setLikeCount(res.count);
      })
      .catch(() => {});

    checkBookmark(newsId)
      .then((res) => {
        setSaved(res.saved);
        setSaveCount(res.count);
      })
      .catch(() => {});
  }, [newsId]);

  const executeLike = async () => {
    setLikeBusy(true);
    try {
      if (liked) {
        const res = await unlikeArticle(newsId);
        setLiked(false);
        setLikeCount(res.count ?? Math.max(0, likeCount - 1));
      } else {
        const res = await likeArticle(newsId);
        setLiked(true);
        setLikeCount(res.count ?? likeCount + 1);
        setLikeBurst(true);
        setTimeout(() => setLikeBurst(false), 500);
      }
    } catch {
      // Ignore transient errors
    } finally {
      setLikeBusy(false);
    }
  };

  const executeSave = async () => {
    setSaveBusy(true);
    try {
      if (saved) {
        const res = await removeBookmark(newsId);
        setSaved(false);
        setSaveCount(res.count ?? Math.max(0, saveCount - 1));
      } else {
        const res = await addBookmark(newsId);
        setSaved(true);
        setSaveCount(res.count ?? saveCount + 1);
        setSaveBurst(true);
        setTimeout(() => setSaveBurst(false), 500);
      }
    } catch {
      // Ignore transient errors
    } finally {
      setSaveBusy(false);
    }
  };

  const handleLikeClick = () => {
    if (!getToken()) {
      setPendingAction("like");
      setAuthModalOpen(true);
      return;
    }
    executeLike();
  };

  const handleSaveClick = () => {
    if (!getToken()) {
      setPendingAction("save");
      setAuthModalOpen(true);
      return;
    }
    executeSave();
  };

  const handleAuthSuccess = async () => {
    // Refresh current user's status first, then execute pending action if not already done
    const [likeRes, saveRes] = await Promise.all([
      getLikeStatus(newsId).catch(() => ({ liked: false, count: likeCount })),
      checkBookmark(newsId).catch(() => ({ saved: false, count: saveCount })),
    ]);
    setLiked(likeRes.liked);
    setLikeCount(likeRes.count);
    setSaved(saveRes.saved);
    setSaveCount(saveRes.count);

    if (pendingAction === "like" && !likeRes.liked) {
      const res = await likeArticle(newsId).catch(() => null);
      if (res) {
        setLiked(true);
        setLikeCount(res.count ?? likeRes.count + 1);
        setLikeBurst(true);
        setTimeout(() => setLikeBurst(false), 500);
      }
    } else if (pendingAction === "save" && !saveRes.saved) {
      const res = await addBookmark(newsId).catch(() => null);
      if (res) {
        setSaved(true);
        setSaveCount(res.count ?? saveRes.count + 1);
        setSaveBurst(true);
        setTimeout(() => setSaveBurst(false), 500);
      }
    }
    setPendingAction(null);
  };

  return (
    <>
      <div className="inline-flex items-center gap-2">
        {/* Like Button */}
        <motion.button
          type="button"
          disabled={likeBusy}
          whileTap={{ scale: 0.92 }}
          onClick={handleLikeClick}
          aria-label={liked ? "Unlike article" : "Like article"}
          className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-colors ${
            liked
              ? "bg-rose-600 text-white border-rose-600 shadow-sm"
              : "border-rule bg-paper-card hover:border-rose-500 text-ink"
          }`}
        >
          {likeBurst && (
            <motion.span
              initial={{ scale: 0.8, opacity: 0.7 }}
              animate={{ scale: 1.9, opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-rose-500"
            />
          )}
          <motion.span
            animate={
              likeBurst
                ? { scale: [1, 1.4, 1], rotate: [0, -12, 10, 0] }
                : { scale: 1, rotate: 0 }
            }
            transition={{ duration: 0.35 }}
            className="inline-flex"
          >
            <Heart className={`w-3.5 h-3.5 ${liked ? "fill-current" : ""}`} />
          </motion.span>
          <span>{liked ? "Liked" : "Like"}</span>
          <span
            className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
              liked ? "bg-white/20 text-white" : "bg-paper-subtle text-ink-muted"
            }`}
          >
            <AnimatedCount count={likeCount} />
          </span>
        </motion.button>

        {/* Save Button */}
        <motion.button
          type="button"
          disabled={saveBusy}
          whileTap={{ scale: 0.92 }}
          onClick={handleSaveClick}
          aria-label={saved ? "Remove from saved articles" : "Save article"}
          className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-colors ${
            saved
              ? "bg-brand text-white border-brand shadow-sm"
              : "border-rule bg-paper-card hover:border-brand text-ink"
          }`}
        >
          {saveBurst && (
            <motion.span
              initial={{ scale: 0.8, opacity: 0.7 }}
              animate={{ scale: 1.9, opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-brand"
            />
          )}
          <motion.span
            animate={
              saveBurst
                ? { scale: [1, 1.35, 1], y: [0, -3, 0] }
                : { scale: 1, y: 0 }
            }
            transition={{ duration: 0.35 }}
            className="inline-flex"
          >
            <Bookmark className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`} />
          </motion.span>
          <span>{saved ? "Saved" : "Save"}</span>
          <span
            className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
              saved ? "bg-white/20 text-white" : "bg-paper-subtle text-ink-muted"
            }`}
          >
            <AnimatedCount count={saveCount} />
          </span>
        </motion.button>
      </div>

      <AuthModal
        open={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingAction(null);
        }}
        onSuccess={handleAuthSuccess}
      />
    </>
  );
}
