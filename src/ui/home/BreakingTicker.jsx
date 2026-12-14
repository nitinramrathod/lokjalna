"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Radio } from "lucide-react";
import Container from "@/components/ui/Container";
import { getArticleUrl } from "@/components/news/NewsCard";

export default function BreakingTicker({ items = [] }) {
  const [paused, setPaused] = useState(false);
  const trackRef = useRef(null);
  const offsetRef = useRef(0);
  const pausedRef = useRef(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    if (!items || items.length === 0) return;

    let rafId;
    let lastTime = performance.now();
    const SPEED_PX_PER_SEC = 55;

    const step = (now) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const track = trackRef.current;
      if (track && !pausedRef.current) {
        const halfWidth = track.scrollWidth / 2;
        if (halfWidth > 0) {
          offsetRef.current += SPEED_PX_PER_SEC * dt;
          if (offsetRef.current >= halfWidth) {
            offsetRef.current -= halfWidth;
          }
          track.style.transform = `translate3d(-${offsetRef.current}px, 0, 0)`;
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [items]);

  if (!items || items.length === 0) return null;

  const repeatHalf = Math.max(1, Math.ceil(6 / items.length));
  const halfTrack = Array.from({ length: repeatHalf }).flatMap(() => items);
  const tickerItems = [...halfTrack, ...halfTrack];

  return (
    <div
      className="border-b border-rule bg-slate-900 text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Container className="flex h-10 items-center gap-3 overflow-hidden">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded bg-brand px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
          <Radio className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
          Breaking
        </span>
        <div className="relative flex-1 overflow-hidden">
          <div
            ref={trackRef}
            className="flex w-max items-center gap-8 whitespace-nowrap text-xs font-medium text-slate-200 will-change-transform sm:text-sm"
          >
            {tickerItems.map((item, idx) => (
              <Link
                key={`${item?._id || idx}-${idx}`}
                href={getArticleUrl(item)}
                className="inline-flex items-center gap-3 transition-colors hover:text-amber-300"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-brand-saffron" aria-hidden="true" />
                <span>{item?.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}
