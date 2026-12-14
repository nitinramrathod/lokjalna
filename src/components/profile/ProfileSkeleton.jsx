import React from "react";
import Container from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

export default function ProfileSkeleton() {
  return (
    <div className="relative min-h-[80vh] overflow-hidden bg-gradient-to-br from-zinc-100 via-paper to-zinc-200/70 dark:from-[#0E1015] dark:via-[#12151C] dark:to-[#181B24] py-10">
      <Container className="relative z-10">
        {/* Hero Profile Card Skeleton */}
        <div className="mb-8 rounded-3xl border border-white/60 dark:border-zinc-700/60 bg-white/75 dark:bg-zinc-900/65 backdrop-blur-xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(15,23,42,0.08)]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <Skeleton className="w-24 h-24 rounded-full shrink-0" />
              <div className="space-y-3">
                <Skeleton className="h-7 w-48 rounded-lg" />
                <Skeleton className="h-4 w-56 rounded" />
                <div className="flex items-center gap-3 pt-1">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-2 w-36 rounded-full" />
                </div>
              </div>
            </div>
            <Skeleton className="h-10 w-28 rounded-xl" />
          </div>
        </div>

        {/* Navigation Tabs Skeleton */}
        <div className="mb-6 grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-2xl border border-white/60 dark:border-zinc-700/60 bg-white/60 dark:bg-zinc-900/55 p-1.5">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-10 w-full rounded-xl" />
          ))}
        </div>

        {/* Main Content Panel Skeleton */}
        <div className="rounded-3xl border border-white/60 dark:border-zinc-700/60 bg-white/75 dark:bg-zinc-900/65 backdrop-blur-xl p-6 sm:p-8 space-y-5">
          <div className="space-y-2">
            <Skeleton className="h-7 w-52 rounded-lg" />
            <Skeleton className="h-4 w-80 max-w-full rounded" />
          </div>
          <div className="space-y-4 max-w-xl pt-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-3.5 w-24 rounded" />
                <Skeleton className={`w-full rounded-xl ${i === 3 ? "h-24" : "h-11"}`} />
              </div>
            ))}
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
        </div>
      </Container>
    </div>
  );
}
