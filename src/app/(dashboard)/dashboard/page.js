"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Newspaper,
  FileText,
  Mail,
  Tags,
  FolderKanban,
  PlusCircle,
  ArrowRight,
} from "lucide-react";
import { fetchStats } from "@/utils/services/dashboard.services";
import { Skeleton } from "@/components/ui/Skeleton";
import useAuth from "@/utils/helper/useAuth";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const user = useAuth();
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await fetchStats();
        setData(res?.data?.data || {});
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const statCards = [
    {
      label: "Total News",
      value: data?.totalNews,
      icon: Newspaper,
      href: "/dashboard/news",
      tone: "bg-red-50 text-brand",
    },
    {
      label: "Total Articles",
      value: data?.totalArticles,
      icon: FileText,
      href: "/dashboard/articles",
      tone: "bg-amber-50 text-amber-700",
    },
    {
      label: "Categories",
      value: data?.totalCategories,
      icon: FolderKanban,
      href: isAdmin ? "/dashboard/categories" : null,
      tone: "bg-blue-50 text-blue-700",
    },
    {
      label: "Tags",
      value: data?.totalTags,
      icon: Tags,
      href: isAdmin ? "/dashboard/tags" : null,
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Submissions",
      value: data?.totalSubmissions,
      icon: Mail,
      href: isAdmin ? "/dashboard/submissions" : null,
      tone: "bg-purple-50 text-purple-700",
    },
    {
      label: "Team Users",
      value: data?.totalUsers,
      icon: Users,
      href: isAdmin ? "/dashboard/users" : null,
      tone: "bg-slate-100 text-slate-700",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
            Newsroom Overview
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Welcome back{user?.name ? `, ${user.name}` : ""}. Manage publications,
            categories, and reader submissions.
          </p>
        </div>

        <Link
          href="/dashboard/news/add"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-hover"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          Publish News
        </Link>
      </div>

      {/* Stat Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          const cardContent = (
            <div className="flex items-center justify-between rounded-xl border border-rule bg-paper-card p-5 shadow-editorial transition-all hover:border-ink/25 hover:shadow-editorial-md">
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.tone}`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    {stat.label}
                  </p>
                  {loading ? (
                    <Skeleton className="mt-1.5 h-7 w-14" />
                  ) : (
                    <p className="mt-0.5 font-serif text-2xl font-bold text-ink tabular-nums">
                      {stat.value ?? "--"}
                    </p>
                  )}
                </div>
              </div>
              {stat.href && (
                <ArrowRight className="h-4 w-4 text-ink-faint" aria-hidden="true" />
              )}
            </div>
          );

          return stat.href ? (
            <Link key={stat.label} href={stat.href} className="block">
              {cardContent}
            </Link>
          ) : (
            <div key={stat.label}>{cardContent}</div>
          );
        })}
      </div>

      {/* Quick Editorial Actions */}
      <div className="rounded-xl border border-rule bg-paper-card p-6 shadow-editorial">
        <h2 className="font-serif text-lg font-bold text-ink">Quick Actions</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/dashboard/news/add"
            className="rounded-lg border border-rule bg-paper p-4 transition-colors hover:border-brand hover:bg-paper-card"
          >
            <p className="text-sm font-semibold text-ink">Create News Story</p>
            <p className="mt-1 text-xs text-ink-muted">
              Draft and publish breaking or local news
            </p>
          </Link>
          <Link
            href="/dashboard/articles/add"
            className="rounded-lg border border-rule bg-paper p-4 transition-colors hover:border-brand hover:bg-paper-card"
          >
            <p className="text-sm font-semibold text-ink">Create Editorial Article</p>
            <p className="mt-1 text-xs text-ink-muted">
              Publish long-form opinion or analysis
            </p>
          </Link>
          <Link
            href="/dashboard/news"
            className="rounded-lg border border-rule bg-paper p-4 transition-colors hover:border-brand hover:bg-paper-card"
          >
            <p className="text-sm font-semibold text-ink">Manage All News</p>
            <p className="mt-1 text-xs text-ink-muted">
              Edit, toggle status, or review stories
            </p>
          </Link>
          <Link
            href="/"
            target="_blank"
            className="rounded-lg border border-rule bg-paper p-4 transition-colors hover:border-brand hover:bg-paper-card"
          >
            <p className="text-sm font-semibold text-ink">Preview Live Website</p>
            <p className="mt-1 text-xs text-ink-muted">
              View public homepage in a new tab
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
