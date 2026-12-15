"use client";
import React, { useCallback, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import { getArticleUrl } from "@/components/news/NewsCard";
import {
  calculateReadingTime,
  formatDateToReadable,
} from "@/utils/helper/dateFormater";

const FALLBACK_IMG = "/images/placeholders/card-placeholder.png";
const AUTO_SCROLL_MS = 7000;

const slideVariants = {
  enter: (dir) => ({
    x: dir > 0 ? "100%" : "-100%",
  }),
  center: {
    x: "0%",
  },
  exit: (dir) => ({
    x: dir > 0 ? "-100%" : "100%",
  }),
};

export default function HeroSlider({ stories = [] }) {
  const items = stories.slice(0, 10);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const total = items.length;

  const goTo = useCallback(
    (nextIdx) => {
      if (total <= 1) return;
      const wrapped = ((nextIdx % total) + total) % total;
      if (wrapped === index) return;
      setDirection(nextIdx > index ? 1 : -1);
      setIndex(wrapped);
    },
    [index, total]
  );

  const goNext = useCallback(() => {
    if (total <= 1) return;
    setDirection(1);
    setIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    setDirection(-1);
    setIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  if (total === 0) return null;

  const current = items[index] || items[0];
  const leadHref = getArticleUrl(current, "trending");
  const readMins = calculateReadingTime(
    current?.long_description || current?.short_description
  );

  const handleDragStart = () => {
    setIsDragging(true);
  };

  const handleDragEnd = (_event, info) => {
    setIsDragging(false);
    if (total <= 1) return;
    if (info.offset.x < -50 || info.velocity.x < -300) {
      goNext();
    } else if (info.offset.x > 50 || info.velocity.x > 300) {
      goPrev();
    }
  };

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="select-none"
    >
      {/* Section Header Bar */}
      <div className="mb-4 flex items-center justify-between border-b-2 border-brand pb-2">
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-bold uppercase tracking-widest text-brand">
            Lead Story
          </span>
          {total > 1 && (
            <span className="rounded-full bg-paper-subtle px-2 py-0.5 text-[11px] font-semibold text-ink-muted tabular-nums">
              {index + 1} / {total}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {current?.category?.name && (
            <Badge tone="brand-soft">{current.category.name}</Badge>
          )}
          {total > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous lead story"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-rule bg-paper-card text-ink-secondary transition-colors hover:border-brand hover:text-brand"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next lead story"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-rule bg-paper-card text-ink-secondary transition-colors hover:border-brand hover:text-brand"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Animated Slide Viewport */}
      <div className="relative overflow-hidden">
        <AnimatePresence mode="popLayout" custom={direction} initial={false}>
          <motion.article
            key={current?._id || index}
            custom={direction}
            variants={shouldReduceMotion ? undefined : slideVariants}
            initial={shouldReduceMotion ? false : "enter"}
            animate="center"
            exit={shouldReduceMotion ? undefined : "exit"}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            drag={total > 1 && !shouldReduceMotion ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            className="group w-full touch-pan-y cursor-grab active:cursor-grabbing"
          >
            <Link
              href={leadHref}
              draggable={false}
              className="relative block aspect-[16/9] w-full overflow-hidden rounded-xl bg-paper-subtle shadow-editorial"
            >
              <Image
                src={current?.image || FALLBACK_IMG}
                alt={current?.name || "Featured story"}
                fill
                priority={index === 0}
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
              {total > 1 && !paused && !isDragging && !shouldReduceMotion && (
                <motion.span
                  key={`progress-${index}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: AUTO_SCROLL_MS / 1000, ease: "linear" }}
                  onAnimationComplete={() => {
                    if (!paused && !isDragging) goNext();
                  }}
                  style={{ transformOrigin: "left" }}
                  className="absolute inset-x-0 bottom-0 h-1 bg-brand/90"
                  aria-hidden="true"
                />
              )}
            </Link>

            <div className="mt-5">
              {current?.tags?.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-2">
                  {current.tags.slice(0, 4).map((tag, idx) => (
                    <Badge key={`${tag?.name}-${idx}`} tone="saffron">
                      {tag?.name}
                    </Badge>
                  ))}
                </div>
              )}

              <Link href={leadHref} className="block" draggable={false}>
                <h1 className="font-serif text-2xl font-bold leading-tight tracking-tight text-ink transition-colors group-hover:text-brand sm:text-3xl lg:text-[38px] lg:leading-[1.18]">
                  {current?.name}
                </h1>
              </Link>

              {current?.short_description && (
                <p className="mt-3 line-clamp-3 text-base leading-relaxed text-ink-secondary sm:text-lg">
                  {current.short_description}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-3 text-xs font-medium text-ink-muted sm:text-sm">
                <div className="flex flex-wrap items-center gap-3">
                  {current?.author_name && (
                    <span className="font-semibold text-ink">
                      By {current.author_name}
                    </span>
                  )}
                  <time dateTime={current?.publish_date}>
                    {formatDateToReadable(current?.publish_date)}
                  </time>
                  {current?.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                      {current.location}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {readMins} min read
                  </span>
                </div>

                <Link
                  href={leadHref}
                  className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                >
                  Read full story
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>

      {/* Pagination Dots */}
      {total > 1 && (
        <div
          role="tablist"
          aria-label="Lead stories pagination"
          className="mt-5 flex items-center justify-center gap-2"
        >
          {items.map((item, idx) => {
            const isActive = idx === index;
            return (
              <button
                key={item?._id || idx}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Show story ${idx + 1}: ${item?.name || ""}`}
                onClick={() => goTo(idx)}
                className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
                  isActive
                    ? "w-7 bg-brand"
                    : "w-2 bg-rule hover:bg-ink-muted"
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
