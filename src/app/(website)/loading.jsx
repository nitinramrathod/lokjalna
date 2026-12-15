import React from "react";
import Container from "@/components/ui/Container";
import { Skeleton, NewsCardSkeleton } from "@/components/ui/Skeleton";

export default function HomeLoading() {
  return (
    <div>
      {/* Breaking Ticker Skeleton */}
      <div className="border-b border-rule bg-slate-900">
        <Container className="flex h-10 items-center gap-3">
          <Skeleton className="h-5 w-20 bg-slate-700" />
          <Skeleton className="h-4 w-2/3 bg-slate-800" />
        </Container>
      </div>

      {/* Topic Highlights Strip Skeleton */}
      <div className="border-b border-rule bg-paper-card py-2.5 md:py-5">
        <Container>
          <div className="flex items-center gap-2 overflow-hidden md:hidden">
            {[1, 2, 3, 4].map((item) => (
              <Skeleton key={item} className="h-9 w-28 shrink-0 rounded-full" />
            ))}
          </div>
          <div className="hidden gap-3 md:grid md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="flex items-center gap-3.5 rounded-lg border border-rule/80 bg-paper p-3"
              >
                <Skeleton className="h-14 w-14 shrink-0 rounded-md" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        </Container>
      </div>

      {/* Hero Editorial Grid Skeleton */}
      <section className="py-8 sm:py-10">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Lead Story Skeleton */}
            <div className="lg:col-span-8">
              <div className="mb-4 flex items-center justify-between border-b-2 border-rule pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-5 w-20 rounded" />
              </div>
              <Skeleton className="aspect-[16/9] w-full rounded-xl" />
              <div className="mt-5 space-y-3">
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16 rounded" />
                  <Skeleton className="h-5 w-20 rounded" />
                </div>
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-4/5" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-2/3" />
                <div className="flex items-center justify-between border-t border-rule pt-3">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-4 w-28" />
                </div>
              </div>
              <div className="mt-5 flex items-center justify-center gap-2">
                <Skeleton className="h-2 w-7 rounded-full" />
                <Skeleton className="h-2 w-2 rounded-full" />
                <Skeleton className="h-2 w-2 rounded-full" />
                <Skeleton className="h-2 w-2 rounded-full" />
              </div>
            </div>

            {/* Trending Sidebar Skeleton */}
            <div className="lg:col-span-4 space-y-6">
              <div className="rounded-xl border border-rule bg-paper-card p-5 shadow-editorial">
                <div className="mb-4 flex items-center justify-between border-b-2 border-rule pb-2.5">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-4 w-12" />
                </div>
                <div className="divide-y divide-rule/70">
                  {[1, 2, 3, 4].map((item) => (
                    <div key={item} className="flex items-start gap-3.5 py-3 first:pt-0 last:pb-0">
                      <Skeleton className="h-6 w-5 shrink-0" />
                      <Skeleton className="h-20 w-24 shrink-0 rounded-md" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-3 w-16" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-rule bg-paper-subtle p-5 space-y-2.5">
                <Skeleton className="h-5 w-44" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-5/6" />
                <Skeleton className="h-4 w-24 pt-1" />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Top Stories Grid Skeleton */}
      <section className="border-t border-rule bg-paper-card py-8 sm:py-10">
        <Container>
          <div className="mb-6 flex items-end justify-between border-b-2 border-rule pb-3">
            <div className="space-y-2">
              <Skeleton className="h-7 w-40" />
              <Skeleton className="h-4 w-72" />
            </div>
            <Skeleton className="h-4 w-16" />
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <NewsCardSkeleton />
            <NewsCardSkeleton />
            <NewsCardSkeleton />
            <NewsCardSkeleton />
          </div>
        </Container>
      </section>
    </div>
  );
}
