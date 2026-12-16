"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, Menu, ChevronRight, User } from "lucide-react";
import Sidebar from "./sidebar/Sidebar";
import NotificationBell from "@/components/notifications/NotificationBell";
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
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuth();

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
              <div className="flex items-center gap-2 rounded-full border border-rule bg-paper py-1 pl-1 pr-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <div className="hidden text-left sm:block">
                  <p className="text-xs font-semibold leading-none text-ink">
                    {user.name}
                  </p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-wider text-ink-muted">
                    {user.role || "Editor"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
