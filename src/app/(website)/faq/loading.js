import React from "react";
import Container from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

export default function FaqLoading() {
  return (
    <Container className="py-12 sm:py-16">
      <div className="max-w-3xl mx-auto space-y-10">
        {/* Header Skeleton */}
        <div className="flex flex-col items-center text-center space-y-3">
          <Skeleton className="h-6 w-40 rounded-full" />
          <Skeleton className="h-10 w-80 max-w-full rounded-lg" />
          <Skeleton className="h-4 w-96 max-w-full rounded" />
        </div>

        {/* Search & Filter Bar Skeleton */}
        <div className="rounded-2xl border border-rule bg-paper-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Skeleton className="h-10 flex-1 rounded-xl" />
            <div className="flex gap-2">
              <Skeleton className="h-10 w-24 rounded-lg" />
              <Skeleton className="h-10 w-24 rounded-lg" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-7 w-24 rounded-full" />
            ))}
          </div>
        </div>

        {/* FAQ Category Groups Skeleton */}
        {[1, 2].map((group) => (
          <div key={group} className="space-y-3">
            <div className="flex items-center justify-between border-b border-rule pb-2.5">
              <Skeleton className="h-7 w-44 rounded-lg" />
              <Skeleton className="h-4 w-20 rounded" />
            </div>
            <div className="space-y-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-rule bg-paper-card px-5 py-4 flex items-center justify-between gap-4"
                >
                  <Skeleton className="h-5 w-3/4 rounded" />
                  <Skeleton className="h-7 w-7 rounded-full shrink-0" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
}
