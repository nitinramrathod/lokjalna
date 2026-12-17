"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, Menu, ChevronRight, User, LogOut } from "lucide-react";
import Sidebar from "./sidebar/Sidebar";
import NotificationBell from "@/components/notifications/NotificationBell";
import SignOutModal from "@/components/auth/SignOutModal";
import { clearToken, clearUser } from "@/utils/helper/localStorage";
import { logoutUser } from "@/utils/services/auth.services";
import useAuth from "@/utils/helper/useAuth";

const ADMIN_ONLY_PREFIXES = [
  "/dashboard/locations",
  "/dashboard/submissions",
  "/dashboard/citizen",
  "/dashboard/corrections",
  "/dashboard/faqs",
  "/dashboard/notifications",
  "/dashboard/activity",
  "/dashboard/users",
];

const EDITORIAL_PREFIXES = [
  "/dashboard/categories",
  "/dashboard/tags",
];

export default function LayoutWrapper({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const userMenuRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuth();

  useEffect(() => {
    const onOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const confirmLogOut = async () => {
    setSigningOut(true);
    await logoutUser();
    clearToken();
    clearUser();
    window.location.href = "/";
  };

  useEffect(() => {
    const role = user?.role;
    if (!role || role === "admin") return;

    const isAdminRoute = ADMIN_ONLY_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );
    if (isAdminRoute) {
      router.replace("/dashboard");
      return;
    }

    const isEditorialRoute = EDITORIAL_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );
    if (isEditorialRoute && role !== "editor") {
      router.replace("/dashboard");
    }
  }, [user?.role, pathname, router]);

  const segments = pathname
    .split("/")
    .filter(Boolean)
    .map((seg, idx, arr) => ({
      label: seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, " "),
      href: "/" + arr.slice(0, idx + 1).join("/"),
    }));

  return (
    <div className="flex min-h-screen bg-paper">
      <Sidebar
        collapsed={collapsed}
        toggleSidebar={() => setCollapsed((p) => !p)}
        mobileOpen={mobileOpen}
        closeMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top CMS Navigation Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-rule bg-paper-card px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-rule text-ink lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-ink-muted truncate">
              {segments.map((seg, idx) => (
                <React.Fragment key={seg.href}>
                  {idx > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
                  {idx === segments.length - 1 ? (
                    <span className="truncate font-semibold text-ink">
                      {seg.label}
                    </span>
                  ) : (
                    <Link
                      href={seg.href}
                      className="truncate hover:text-brand"
                    >
                      {seg.label}
                    </Link>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <NotificationBell />
            <Link
              href="/profile"
              className="hidden items-center gap-1.5 rounded-md border border-rule bg-paper-subtle px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-brand hover:text-brand sm:inline-flex"
            >
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              Reader Dashboard
            </Link>
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-md border border-rule bg-paper-subtle px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-brand hover:text-brand sm:inline-flex"
            >
              View Site
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            {user?.name && (
              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((p) => !p)}
                  aria-label="Open account menu"
                  aria-expanded={userMenuOpen}
                  className="flex items-center gap-2 rounded-full border border-rule bg-paper p-1 transition-colors hover:border-brand sm:pr-3"
                >
                  {user.image ? (
                    <Image
                      src={user.image}
                      alt={user.name}
                      width={28}
                      height={28}
                      unoptimized
                      referrerPolicy="no-referrer"
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <div className="hidden text-left sm:block">
                    <p className="text-xs font-semibold leading-none text-ink">
                      {user.name}
                    </p>
                    <p className="mt-0.5 text-[10px] uppercase tracking-wider text-ink-muted">
                      {user.role || "Editor"}
                    </p>
                  </div>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-rule bg-paper-card p-1.5 shadow-editorial-lg">
                    <div className="flex items-center gap-3 border-b border-rule/70 px-3 py-2.5">
                      {user.image ? (
                        <Image
                          src={user.image}
                          alt={user.name}
                          width={36}
                          height={36}
                          unoptimized
                          referrerPolicy="no-referrer"
                          className="h-9 w-9 shrink-0 rounded-full object-cover border border-rule"
                        />
                      ) : (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                          {user.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-ink">
                          {user.name}
                        </p>
                        {user.email && (
                          <p className="truncate text-[11px] text-ink-muted">
                            {user.email}
                          </p>
                        )}
                        <span className="mt-1 inline-block rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand">
                          {user.role === "publisher" ? "writer" : user.role || "Editor"}
                        </span>
                      </div>
                    </div>

                    <div className="py-1">
                      <Link
                        href="/profile"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-paper-subtle hover:text-brand"
                      >
                        <User className="h-3.5 w-3.5 text-brand" />
                        <span>Reader Dashboard</span>
                      </Link>
                      <Link
                        href="/"
                        target="_blank"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-paper-subtle hover:text-brand"
                      >
                        <ExternalLink className="h-3.5 w-3.5 text-ink-muted" />
                        <span>View Site</span>
                      </Link>
                    </div>

                    <div className="my-1 border-t border-rule/70" />

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        setSignOutOpen(true);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      <SignOutModal
        open={signOutOpen}
        loading={signingOut}
        onClose={() => setSignOutOpen(false)}
        onConfirm={confirmLogOut}
      />
    </div>
  );
}
