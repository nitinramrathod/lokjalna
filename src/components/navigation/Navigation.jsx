"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Search,
  Menu,
  X,
  User,
  LayoutDashboard,
  Calendar,
  ArrowRight,
} from "lucide-react";
import Container from "@/components/ui/Container";
import ThemeToggle from "@/components/theme/ThemeToggle";
import navigationLinks from "@/utils/constants/navigation-links.constant";
import { getUser } from "@/utils/helper/localStorage";
import { formatDateWithDay } from "@/utils/helper/dateFormater";
import logo from "@/assets/images/full-logo.svg";
import logoWhite from "@/assets/images/full-logo-white.svg";
import shortLogo from "@/assets/images/short-logo.svg";

export default function Navigation() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [user, setUser] = useState(null);
  const [todayLabel, setTodayLabel] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.get("query") || "";
  const searchInputRef = useRef(null);
  const mobileSearchRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    setTodayLabel(formatDateWithDay(new Date()));
  }, []);

  useEffect(() => {
    let lastY = typeof window !== "undefined" ? window.scrollY : 0;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const currentY = window.scrollY;
        if (currentY <= 40) {
          setIsCompact(false);
        } else if (currentY > 120 && currentY > lastY) {
          setIsCompact(true);
        } else if (currentY < lastY - 24) {
          setIsCompact(false);
        }
        lastY = currentY;
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    try {
      const rawUser = getUser();
      if (rawUser) {
        const parsed = JSON.parse(rawUser);
        if (parsed?.name) {
          parsed.initial = parsed.name.charAt(0).toUpperCase();
        }
        setUser(parsed);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (pathname === "/search" && searchInputRef.current) {
      searchInputRef.current.value = query;
    }
  }, [query, pathname]);

  const handleSearch = (e, ref) => {
    e?.preventDefault();
    const val = ref?.current?.value?.trim() || "";
    setMobileOpen(false);
    if (val) {
      router.push(`/search?query=${encodeURIComponent(val)}`);
    } else {
      router.push("/search");
    }
  };

  const collapseTop = isCompact && !mobileOpen;

  return (
    <>
    <header className="fixed inset-x-0 top-0 z-40 border-b border-rule bg-paper-card/95 backdrop-blur-md transition-shadow duration-300">
      {/* Collapsible Top Utility Bar + Main Masthead (collapses smoothly on scroll down) */}
      <div
        className={`relative z-50 grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          collapseTop
            ? "md:grid-rows-[0fr] md:opacity-0"
            : "grid-rows-[1fr] opacity-100"
        }`}
      >
        <div className={collapseTop ? "overflow-hidden" : "overflow-visible"}>
          {/* Top editorial utility bar */}
          <div className="relative z-50 hidden h-9 border-b border-rule/70 bg-paper-subtle text-xs text-ink-muted md:block">
            <Container className="flex h-full items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5 font-medium text-ink-secondary">
                  <Calendar className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                  {todayLabel || "Jalna, Maharashtra"}
                </span>
                <span className="h-3 w-px bg-rule" aria-hidden="true" />
                <span>सत्याची ज्योत, जालन्याचा आवाज</span>
              </div>
              <div className="flex items-center gap-3">
                <ThemeToggle />
                <span className="h-3 w-px bg-rule" aria-hidden="true" />
                <Link
                  href="/contact-us"
                  className="font-medium text-ink-secondary transition-colors hover:text-brand"
                >
                  Submit a News Tip
                </Link>
                <span className="h-3 w-px bg-rule" aria-hidden="true" />
                {user?.initial ? (
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 font-semibold text-brand hover:underline"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                    CMS Dashboard
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1 font-medium text-ink-secondary transition-colors hover:text-brand"
                  >
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                    Staff Login
                  </Link>
                )}
              </div>
            </Container>
          </div>

          {/* Main masthead */}
          <Container
            className={`flex items-center justify-between gap-3 transition-[height] duration-300 ease-out ${
              collapseTop ? "h-14 md:h-[72px]" : "h-16 md:h-[72px]"
            }`}
          >
        <Link
          href="/"
          className="flex shrink-0 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded"
          aria-label="जालना लोकज्योत Home"
        >
          <Image
            src={logo}
            alt="जालना लोकज्योत"
            priority
            className="hidden h-10 w-auto sm:block dark:sm:hidden"
          />
          <Image
            src={logoWhite}
            alt="जालना लोकज्योत"
            priority
            className="hidden h-10 w-auto dark:sm:block"
          />
          <Image
            src={shortLogo}
            alt="जालना लोकज्योत"
            priority
            className="block h-9 w-auto sm:hidden"
          />
        </Link>

        {/* Desktop Search & Account */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <form
            onSubmit={(e) => handleSearch(e, searchInputRef)}
            role="search"
            className="relative hidden sm:block"
          >
            <label htmlFor="desktop-news-search" className="sr-only">
              Search news
            </label>
            <input
              id="desktop-news-search"
              ref={searchInputRef}
              type="search"
              defaultValue={query}
              placeholder="Search news, topics..."
              className="h-10 w-56 rounded-full border border-rule bg-paper-subtle pl-4 pr-10 text-sm text-ink placeholder:text-ink-muted transition-all focus:w-72 focus:border-brand focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-brand/15 lg:w-64"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-brand hover:text-white"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {user?.initial ? (
            <Link
              href="/dashboard"
              title="Go to Dashboard"
              className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-rule bg-brand text-sm font-bold text-white transition-transform hover:scale-105"
            >
              {user?.image ? (
                <Image
                  src={user.image}
                  width={36}
                  height={36}
                  alt={user.name || "User"}
                  className="h-full w-full object-cover"
                />
              ) : (
                user.initial
              )}
            </Link>
          ) : (
            <Link
              href="/login"
              aria-label="Login"
              title="Staff Login"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-rule bg-paper-subtle text-ink-secondary transition-colors hover:border-brand hover:text-brand sm:hidden"
            >
              <User className="h-4 w-4" />
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-rule text-ink transition-colors hover:bg-paper-subtle md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
          </Container>
        </div>
      </div>

      {/* Desktop Category Bar */}
      <nav
        aria-label="Primary Navigation"
        className={`hidden h-11 bg-paper-card transition-colors duration-300 md:block ${
          collapseTop ? "border-t-0" : "border-t border-rule/80"
        }`}
      >
        <Container className="flex h-full items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center gap-1">
            <Link
              href="/"
              aria-label="जालना लोकज्योत Home"
              className={`flex shrink-0 items-center overflow-hidden transition-all duration-300 ease-out ${
                collapseTop ? "mr-2 w-8 opacity-100" : "w-0 opacity-0 pointer-events-none"
              }`}
            >
              <Image src={shortLogo} alt="जालना लोकज्योत" className="h-7 w-auto" />
            </Link>
            {navigationLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative whitespace-nowrap px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? "text-brand"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3.5 bottom-0 h-0.5 rounded-full bg-brand"
                    />
                  )}
                </Link>
              );
            })}
          </div>

          <Link
            href="/search"
            aria-label="Search news"
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-muted transition-all duration-300 hover:bg-paper-subtle hover:text-brand ${
              collapseTop ? "opacity-100 scale-100" : "opacity-0 scale-90 pointer-events-none"
            }`}
          >
            <Search className="h-4 w-4" />
          </Link>
        </Container>
      </nav>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: "easeOut" }}
            className="overflow-hidden border-t border-rule bg-paper-card md:hidden"
          >
            <Container className="space-y-4 py-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Appearance
                </span>
                <ThemeToggle />
              </div>
              <form
                onSubmit={(e) => handleSearch(e, mobileSearchRef)}
                role="search"
                className="relative"
              >
                <label htmlFor="mobile-news-search" className="sr-only">
                  Search news
                </label>
                <input
                  id="mobile-news-search"
                  ref={mobileSearchRef}
                  type="search"
                  defaultValue={query}
                  placeholder="Search news..."
                  className="h-11 w-full rounded-lg border border-rule bg-paper-subtle pl-4 pr-11 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:bg-paper-card focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md bg-brand text-white"
                >
                  <Search className="h-4 w-4" />
                </button>
              </form>

              <nav aria-label="Mobile Navigation" className="flex flex-col divide-y divide-rule/60">
                {navigationLinks.map((link) => {
                  const isActive =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`flex items-center justify-between py-3 text-base font-semibold ${
                        isActive ? "text-brand" : "text-ink"
                      }`}
                    >
                      <span>{link.name}</span>
                      <ArrowRight className="h-4 w-4 text-ink-faint" />
                    </Link>
                  );
                })}
              </nav>

              <div className="pt-1">
                <Link
                  href={user?.initial ? "/dashboard" : "/login"}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-ink text-sm font-semibold text-white"
                >
                  {user?.initial ? (
                    <>
                      <LayoutDashboard className="h-4 w-4" />
                      Open CMS Dashboard
                    </>
                  ) : (
                    <>
                      <User className="h-4 w-4" />
                      Staff Login
                    </>
                  )}
                </Link>
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
    <div aria-hidden="true" className="h-16 md:h-[154px]" />
    </>
  );
}
