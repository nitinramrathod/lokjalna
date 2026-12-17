"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export default function TopProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  const timerRef = useRef(null);
  const hideTimerRef = useRef(null);
  const safetyTimerRef = useRef(null);
  const activeRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const finishProgress = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = false;
    clearTimers();
    setProgress(100);
    hideTimerRef.current = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 240);
  }, [clearTimers]);

  const startProgress = useCallback(() => {
    clearTimers();
    activeRef.current = true;
    setVisible(true);
    setProgress((prev) => (prev > 12 && prev < 90 ? prev : 15));

    timerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) return prev;
        const step = prev < 40 ? 12 : prev < 70 ? 6 : 2;
        return Math.min(88, prev + step);
      });
    }, 250);

    // Safety timeout so the bar never hangs if a route aborts
    safetyTimerRef.current = setTimeout(() => {
      finishProgress();
    }, 12000);
  }, [clearTimers, finishProgress]);

  // Complete progress when Next.js finishes navigating
  const currentKey = `${pathname}?${searchParams?.toString() || ""}`;
  const prevKeyRef = useRef(currentKey);

  useEffect(() => {
    if (prevKeyRef.current !== currentKey) {
      prevKeyRef.current = currentKey;
      finishProgress();
    }
  }, [currentKey, finishProgress]);

  useEffect(() => {
    const handleClick = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = event.target?.closest?.("a[href]");
      if (!anchor) return;
      if (anchor.hasAttribute("download") || anchor.getAttribute("target") === "_blank") {
        return;
      }

      const rawHref = anchor.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:") ||
        rawHref.startsWith("javascript:")
      ) {
        return;
      }

      try {
        const nextUrl = new URL(anchor.href, window.location.origin);
        if (nextUrl.origin !== window.location.origin) return;

        const nextKey = `${nextUrl.pathname}?${nextUrl.searchParams.toString()}`;
        const hereKey = `${window.location.pathname}?${new URLSearchParams(window.location.search).toString()}`;
        if (nextKey === hereKey) return;

        startProgress();
      } catch {
        // Ignore malformed URLs
      }
    };

    const handlePopState = () => {
      startProgress();
    };

    const origPushState = window.history.pushState;
    window.history.pushState = function (...args) {
      const target = args[2];
      if (typeof target === "string") {
        try {
          const nextUrl = new URL(target, window.location.origin);
          const nextKey = `${nextUrl.pathname}?${nextUrl.searchParams.toString()}`;
          const hereKey = `${window.location.pathname}?${new URLSearchParams(window.location.search).toString()}`;
          if (nextKey !== hereKey) {
            queueMicrotask(startProgress);
          }
        } catch {
          // ignore
        }
      }
      return origPushState.apply(this, args);
    };

    document.addEventListener("click", handleClick, true);
    window.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("popstate", handlePopState);
      window.history.pushState = origPushState;
      clearTimers();
    };
  }, [clearTimers, startProgress]);

  if (!visible && progress === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[9999] h-[3px] overflow-hidden bg-transparent"
    >
      <div
        className="h-full bg-brand shadow-[0_0_10px_rgba(220,38,38,0.65)] transition-all duration-200 ease-out"
        style={{
          width: `${progress}%`,
          opacity: progress === 100 ? 0 : 1,
        }}
      />
    </div>
  );
}
