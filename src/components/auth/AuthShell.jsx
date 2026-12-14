"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Bell, Bookmark, MapPin, Radio, Sparkles } from "lucide-react";
import logo from "@/assets/images/full-logo.svg";
import logoWhite from "@/assets/images/full-logo-white.svg";
import ThemeToggle from "@/components/theme/ThemeToggle";

const NEWS_CARDS = [
  {
    tag: "BREAKING DESK",
    title: "Real-time district & taluka updates across Maharashtra.",
    meta: "Jalna • Live Edition",
    accent: "bg-red-50 dark:bg-red-950/50 border-red-200/80 dark:border-red-900/60",
    pill: "text-brand",
    icon: Radio,
  },
  {
    tag: "PERSONALIZED FEED",
    title: "Follow your State, District & Sub-district stories.",
    meta: "Regional Coverage",
    accent: "bg-zinc-50 dark:bg-zinc-800/80 border-zinc-200 dark:border-zinc-700",
    pill: "text-amber-600 dark:text-amber-400",
    icon: MapPin,
  },
  {
    tag: "READER EDITION",
    title: "Bookmark reports & get instant breaking news alerts.",
    meta: "Saved & Synced",
    accent: "bg-white dark:bg-zinc-800/90 border-zinc-200 dark:border-zinc-700",
    pill: "text-emerald-600 dark:text-emerald-400",
    icon: Bookmark,
  },
];

const TICKER_HEADLINES = [
  "Jalna civic infrastructure & water supply updates",
  "Maharashtra regional policy & agriculture brief",
  "Verified local journalism in Marathi & English",
  "Instant breaking news push alerts for your district",
];

function NewsShowcasePanel({ mode = "signin" }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % NEWS_CARDS.length);
    }, 3600);
    return () => clearInterval(timer);
  }, []);

  const currentCard = NEWS_CARDS[activeIndex];
  const ActiveIcon = currentCard.icon;

  return (
    <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-zinc-100/90 dark:bg-[#1B1F27] p-10 border-l border-zinc-200/80 dark:border-zinc-800">
      {/* Subtle concentric rings inspired by editorial composition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 h-[420px] w-[420px] rounded-full border border-zinc-300/60 dark:border-zinc-700/40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -bottom-10 h-[280px] w-[280px] rounded-full border border-zinc-300/50 dark:border-zinc-700/30"
      />

      {/* Top Live Editorial Status */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/90 dark:bg-zinc-800/90 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-zinc-700 dark:text-zinc-200 shadow-sm border border-zinc-200/80 dark:border-zinc-700">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand" />
          </span>
          Live Newsroom Pulse
        </div>
        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Marathi &amp; English
        </span>
      </div>

      {/* Center Editorial Headline & Animated Floating News Cards */}
      <div className="relative z-10 my-auto py-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
            {mode === "signup" ? "READER MEMBERSHIP" : "TRUSTED REGIONAL JOURNALISM"}
          </span>
          <h2 className="mt-2 font-serif text-3xl xl:text-4xl font-bold leading-tight text-zinc-900 dark:text-zinc-50">
            Stories that matter,{" "}
            <span className="italic font-normal text-brand">from your district</span>{" "}
            to the world.
          </h2>
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 max-w-sm leading-relaxed">
            Stay ahead with verified local reporting, regional alerts, and a reading
            experience tailored to your preferences.
          </p>
        </motion.div>

        {/* Animated Floating Card Stack */}
        <div className="relative mt-8 h-44">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIndex}
              initial={{ opacity: 0, y: 18, rotate: -1.5, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, rotate: -1, scale: 1 }}
              exit={{ opacity: 0, y: -16, rotate: 1, scale: 0.97 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className={`rounded-2xl border p-5 shadow-[0_14px_35px_rgba(0,0,0,0.08)] dark:shadow-[0_18px_40px_rgba(0,0,0,0.45)] ${currentCard.accent}`}
            >
              <div className="flex items-center justify-between mb-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest ${currentCard.pill}`}
                >
                  <ActiveIcon className="w-3.5 h-3.5" />
                  {currentCard.tag}
                </span>
                <Sparkles className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" />
              </div>
              <p className="font-serif text-lg font-bold text-zinc-900 dark:text-zinc-100 leading-snug">
                {currentCard.title}
              </p>
              <div className="mt-3 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <span>{currentCard.meta}</span>
                <span className="inline-flex items-center gap-1 font-medium text-zinc-700 dark:text-zinc-300">
                  <Bell className="w-3 h-3 text-brand" /> Instant Alerts
                </span>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Floating mini pill */}
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-2 right-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 px-3.5 py-2 shadow-[0_10px_25px_rgba(0,0,0,0.1)] dark:shadow-[0_10px_25px_rgba(0,0,0,0.5)] text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-2"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Verified Newsroom
          </motion.div>
        </div>

        {/* Indicator dots */}
        <div className="mt-6 flex items-center gap-2">
          {NEWS_CARDS.map((card, idx) => (
            <button
              key={card.tag}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Show ${card.tag}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === activeIndex
                  ? "w-6 bg-brand"
                  : "w-2 bg-zinc-300 dark:bg-zinc-700 hover:bg-zinc-400"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Bottom Ongoing News Ticker */}
      <div className="relative z-10 overflow-hidden rounded-xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800 px-3.5 py-2.5 shadow-sm">
        <div className="flex items-center gap-2.5 text-xs">
          <span className="shrink-0 rounded bg-brand px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            Wire
          </span>
          <div className="overflow-hidden whitespace-nowrap flex-1">
            <motion.div
              animate={{ x: ["0%", "-50%"] }}
              transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
              className="inline-flex gap-8 text-zinc-600 dark:text-zinc-300 font-medium"
            >
              {[...TICKER_HEADLINES, ...TICKER_HEADLINES].map((headline, idx) => (
                <span key={idx} className="inline-flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-brand" />
                  {headline}
                </span>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AuthShell({
  eyebrow = "01 / SIGN IN",
  title,
  subtitle,
  mode = "signin",
  children,
  footer,
}) {
  return (
    <div className="min-h-screen bg-[#ECEEF2] dark:bg-[#0F1116] text-zinc-900 dark:text-zinc-100 flex flex-col justify-between px-4 py-6 sm:px-6 lg:px-10 transition-colors">
      {/* Top Bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-brand dark:hover:text-brand transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Lokjyot News
        </Link>
        <ThemeToggle />
      </div>

      {/* Main Split Card with Grayish Shadowed UI */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-2 rounded-3xl overflow-hidden bg-zinc-50 dark:bg-[#161920] border border-zinc-200/90 dark:border-zinc-800 shadow-[0_24px_60px_rgba(15,23,42,0.12)] dark:shadow-[0_24px_70px_rgba(0,0,0,0.65)]"
      >
        {/* Left Side: Brand Logo + Form */}
        <div className="p-6 sm:p-10 flex flex-col justify-between bg-white dark:bg-[#161920]">
          <div>
            <div className="mb-7 flex items-center justify-between border-b border-zinc-200/80 dark:border-zinc-800 pb-5">
              <Link
                href="/"
                aria-label="जालना लोकज्योत Home"
                className="inline-flex items-center"
              >
                <Image
                  src={logo}
                  alt="जालना लोकज्योत"
                  priority
                  className="h-9 sm:h-10 w-auto block dark:hidden"
                />
                <Image
                  src={logoWhite}
                  alt="जालना लोकज्योत"
                  priority
                  className="h-9 sm:h-10 w-auto hidden dark:block"
                />
              </Link>
              <span className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-zinc-600 dark:text-zinc-300">
                Digital Edition
              </span>
            </div>

            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 block mb-1.5">
              {eyebrow}
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-1.5">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
                {subtitle}
              </p>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={eyebrow}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.25 }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>

          {footer && (
            <div className="mt-7 pt-5 border-t border-zinc-200/80 dark:border-zinc-800 text-center text-sm text-zinc-600 dark:text-zinc-400">
              {footer}
            </div>
          )}
        </div>

        {/* Right Side: Ongoing News Animation */}
        <NewsShowcasePanel mode={mode} />
      </motion.div>

      <p className="text-center text-xs text-zinc-500 dark:text-zinc-400 mt-6">
        Protected by secure HTTP-only sessions.{" "}
        <Link href="/privacy-policy" className="underline hover:text-brand">
          Privacy Policy
        </Link>{" "}
        &middot;{" "}
        <Link href="/terms-and-conditions" className="underline hover:text-brand">
          Terms
        </Link>
      </p>
    </div>
  );
}
