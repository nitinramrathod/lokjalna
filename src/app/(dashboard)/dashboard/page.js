"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  Bookmark,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Flame,
  FolderKanban,
  Heart,
  Mail,
  Newspaper,
  PlusCircle,
  Radio,
  Tags,
  User,
  Users,
} from "lucide-react";
import { fetchStats } from "@/utils/services/dashboard.services";
import { Skeleton } from "@/components/ui/Skeleton";
import useAuth from "@/utils/helper/useAuth";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const user = useAuth();
  const isAdmin = user?.role === "admin";
  const isEditorial = ["admin", "editor"].includes(user?.role);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await fetchStats();
        setData(res?.data?.data || {});
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
        setApiError(
          error?.response?.data?.message ||
            "Could not load dashboard stats. Please sign out and sign in again."
        );
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const primaryStats = [
    {
      label: "Total News",
      value: data?.totalNews ?? 0,
      icon: Newspaper,
      href: "/dashboard/news",
      tone: "bg-red-50 text-brand dark:bg-red-950/40",
    },
    {
      label: "Total Articles",
      value: data?.totalArticles ?? 0,
      icon: FileText,
      href: "/dashboard/articles",
      tone: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
    },
    {
      label: "Published Live",
      value: data?.activeNews ?? 0,
      icon: CheckCircle2,
      href: "/dashboard/news",
      tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
    },
    {
      label: "Pending Review",
      value: data?.pendingNews ?? 0,
      icon: Clock,
      href: "/dashboard/news",
      tone: "bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300",
    },
    {
      label: "Breaking Ticker",
      value: data?.breakingNewsCount ?? 0,
      icon: Radio,
      href: "/dashboard/news",
      tone: "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300",
    },
    {
      label: "Total Bookmarks",
      value: data?.totalBookmarks ?? 0,
      icon: Bookmark,
      href: null,
      tone: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300",
    },
    ...(isEditorial
      ? [
          {
            label: "Push Subscribers",
            value: data?.totalPushSubscribers ?? 0,
            icon: Bell,
            href: "/dashboard/notifications",
            tone: "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300",
          },
          {
            label: "Submissions",
            value: data?.totalSubmissions ?? 0,
            icon: Mail,
            href: "/dashboard/submissions",
            tone: "bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300",
          },
        ]
      : []),
  ];

  const secondaryStats = [
    {
      label: "Categories",
      value: data?.totalCategories ?? 0,
      icon: FolderKanban,
      href: isEditorial ? "/dashboard/categories" : null,
    },
    {
      label: "Tags",
      value: data?.totalTags ?? 0,
      icon: Tags,
      href: isEditorial ? "/dashboard/tags" : null,
    },
    ...(isEditorial
      ? [
          {
            label: "Users & Team",
            value: data?.totalUsers ?? 0,
            icon: Users,
            href: "/dashboard/users",
          },
        ]
      : []),
  ];

  const mostRead = data?.mostReadNews || [];
  const mostSaved = data?.mostSavedNews || [];
  const mostLiked = data?.mostLikedNews || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-5">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
            Newsroom Analytics &amp; Overview
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Welcome back{user?.name ? `, ${user.name}` : ""}. Monitor live readership,
            bookmarks, and editorial workflows.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/profile"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-rule bg-paper-card px-4 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
          >
            <User className="h-4 w-4 text-brand" aria-hidden="true" />
            Reader Dashboard
          </Link>
          <Link
            href="/dashboard/news/add"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-hover"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Create News
          </Link>
          <Link
            href="/dashboard/articles/add"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-rule bg-paper-card px-4 text-sm font-semibold text-ink hover:border-brand"
          >
            <FileText className="h-4 w-4 text-brand" aria-hidden="true" />
            Create Article
          </Link>
        </div>
      </div>

      {/* Primary KPI Grid */}
      {apiError && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 dark:bg-red-950/40 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-300"
        >
          {apiError}
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {primaryStats.map((stat) => {
          const Icon = stat.icon;
          const cardContent = (
            <div className="flex h-full items-center justify-between rounded-2xl border border-rule bg-paper-card p-5 shadow-editorial transition-all hover:border-brand/40 hover:shadow-editorial-md">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  {stat.label}
                </p>
                {loading ? (
                  <Skeleton className="mt-2 h-8 w-16" />
                ) : (
                  <p className="mt-1.5 font-serif text-3xl font-bold tabular-nums text-ink">
                    {stat.value}
                  </p>
                )}
              </div>
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.tone}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
          );

          return stat.href ? (
            <Link key={stat.label} href={stat.href}>
              {cardContent}
            </Link>
          ) : (
            <div key={stat.label}>{cardContent}</div>
          );
        })}
      </div>

      {/* Secondary Taxonomy & Team Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {secondaryStats.map((stat) => {
          const Icon = stat.icon;
          const inner = (
            <div className="flex items-center justify-between rounded-xl border border-rule bg-paper-subtle/60 px-5 py-3.5 transition-colors hover:border-brand/40">
              <div className="flex items-center gap-3">
                <Icon className="h-4 w-4 text-brand" />
                <span className="text-sm font-semibold text-ink">{stat.label}</span>
              </div>
              {loading ? (
                <Skeleton className="h-5 w-10" />
              ) : (
                <span className="font-mono text-lg font-bold text-ink">{stat.value}</span>
              )}
            </div>
          );
          return stat.href ? (
            <Link key={stat.label} href={stat.href}>
              {inner}
            </Link>
          ) : (
            <div key={stat.label}>{inner}</div>
          );
        })}
      </div>

      {/* Most Read, Most Saved & Most Liked Leaderboards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Most Read News */}
        <div className="rounded-2xl border border-rule bg-paper-card shadow-editorial overflow-hidden">
          <div className="flex items-center justify-between border-b border-rule px-6 py-4">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-brand" />
              <h2 className="font-serif text-lg font-bold text-ink">Most Read News</h2>
            </div>
            <Link
              href="/dashboard/news"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              Manage all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-rule/70 p-2">
            {loading ? (
              <div className="space-y-3 p-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : mostRead.length === 0 ? (
              <p className="p-8 text-center text-sm text-ink-muted">
                No article view data recorded yet.
              </p>
            ) : (
              mostRead.map((item, idx) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-4 rounded-xl px-4 py-3 hover:bg-paper-subtle/60 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="font-serif text-xl font-bold text-brand/50 w-6 shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <Link
                        href={`/dashboard/${
                          item.type === "article" ? "articles" : "news"
                        }/${item._id}`}
                        className="font-semibold text-sm text-ink hover:text-brand line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      <span className="text-[11px] text-ink-muted">
                        {item.category?.name || "News"} &middot;{" "}
                        {item.type === "article" ? "Article" : "News"}
                      </span>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-paper-subtle px-2.5 py-1 text-xs font-semibold text-ink shrink-0">
                    <Eye className="h-3.5 w-3.5 text-brand" />
                    {item.views ?? 0}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Most Saved News */}
        <div className="rounded-2xl border border-rule bg-paper-card shadow-editorial overflow-hidden">
          <div className="flex items-center justify-between border-b border-rule px-6 py-4">
            <div className="flex items-center gap-2">
              <Bookmark className="h-5 w-5 text-brand" />
              <h2 className="font-serif text-lg font-bold text-ink">
                Most Saved (Bookmarked) News
              </h2>
            </div>
            <Link
              href="/dashboard/news"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              View stories <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-rule/70 p-2">
            {loading ? (
              <div className="space-y-3 p-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : mostSaved.length === 0 ? (
              <p className="p-8 text-center text-sm text-ink-muted">
                No reader bookmarks recorded yet.
              </p>
            ) : (
              mostSaved.map((item, idx) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-4 rounded-xl px-4 py-3 hover:bg-paper-subtle/60 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="font-serif text-xl font-bold text-brand/50 w-6 shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <Link
                        href={`/dashboard/${
                          item.type === "article" ? "articles" : "news"
                        }/${item._id}`}
                        className="font-semibold text-sm text-ink hover:text-brand line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      <span className="text-[11px] text-ink-muted">
                        {item.category?.name || "News"} &middot;{" "}
                        {item.views ?? 0} views
                      </span>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-1 text-xs font-semibold text-brand shrink-0">
                    <Bookmark className="h-3.5 w-3.5 fill-current" />
                    {item.saveCount ?? 0}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Most Liked News */}
        <div className="rounded-2xl border border-rule bg-paper-card shadow-editorial overflow-hidden">
          <div className="flex items-center justify-between border-b border-rule px-6 py-4">
            <div className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-rose-500 fill-rose-500" />
              <h2 className="font-serif text-lg font-bold text-ink">
                Most Liked News
              </h2>
            </div>
            <Link
              href="/dashboard/news"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              View stories <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-rule/70 p-2">
            {loading ? (
              <div className="space-y-3 p-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : mostLiked.length === 0 ? (
              <p className="p-8 text-center text-sm text-ink-muted">
                No reader likes recorded yet.
              </p>
            ) : (
              mostLiked.map((item, idx) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-4 rounded-xl px-4 py-3 hover:bg-paper-subtle/60 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="font-serif text-xl font-bold text-rose-500/60 w-6 shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <Link
                        href={`/dashboard/${
                          item.type === "article" ? "articles" : "news"
                        }/${item._id}`}
                        className="font-semibold text-sm text-ink hover:text-brand line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      <span className="text-[11px] text-ink-muted">
                        {item.category?.name || "News"} &middot;{" "}
                        {item.views ?? 0} views
                      </span>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-600 dark:text-rose-400 shrink-0">
                    <Heart className="h-3.5 w-3.5 fill-current" />
                    {item.likesCount ?? 0}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
