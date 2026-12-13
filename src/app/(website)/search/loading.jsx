import React from "react";
import Container from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

export default function SearchLoading() {
  return (
    <section className="py-8 sm:py-12">
      <Container>
        {/* Search Header & Input Skeleton */}
        <div className="mb-8 rounded-xl border border-rule bg-paper-card p-6 shadow-editorial sm:p-8">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="mt-2 h-4 w-80 max-w-full" />
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Skeleton className="h-11 flex-1 rounded-lg" />
            <Skeleton className="h-11 w-full rounded-md sm:w-28" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Filter Sidebar Skeleton */}
          <aside className="lg:col-span-3">
            <div className="rounded-xl border border-rule bg-paper-card p-5 shadow-editorial space-y-4">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-10 w-full rounded-lg" />
              <div className="border-t border-rule pt-4 space-y-2">
                <Skeleton className="h-3.5 w-28" />
                <div className="flex flex-wrap gap-1.5">
                  <Skeleton className="h-6 w-14 rounded-md" />
                  <Skeleton className="h-6 w-16 rounded-md" />
                  <Skeleton className="h-6 w-20 rounded-md" />
                  <Skeleton className="h-6 w-14 rounded-md" />
                </div>
              </div>
            </div>
          </aside>

          {/* Results List Skeleton */}
          <div className="lg:col-span-9 space-y-4">
            <div className="border-b border-rule pb-3">
              <Skeleton className="h-6 w-48" />
            </div>
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="flex flex-col gap-4 rounded-xl border border-rule bg-paper-card p-4 sm:flex-row sm:items-center"
              >
                <Skeleton className="aspect-[16/10] w-full rounded-lg sm:h-32 sm:w-52 sm:shrink-0" />
                <div className="flex-1 space-y-2.5">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
