import React from "react";
import Container from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

export default function OurWritersLoading() {
  return (
    <div className="py-10 sm:py-14">
      <Container>
        {/* Founder Section Skeleton */}
        <div className="mb-14 rounded-xl border border-rule bg-paper-card p-6 shadow-editorial sm:p-8">
          <Skeleton className="mb-3 h-5 w-44 rounded" />
          <Skeleton className="h-9 w-72 max-w-full" />
          <div className="mt-6 flex flex-col-reverse gap-6 lg:flex-row lg:items-center lg:gap-10">
            <div className="flex-1 space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-3/4" />
            </div>
            <Skeleton className="h-64 w-52 shrink-0 self-center rounded-xl lg:self-auto" />
          </div>
        </div>

        {/* Writers Directory Skeleton */}
        <div>
          <div className="mb-8 border-b border-rule pb-4 space-y-2.5">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-full max-w-2xl" />
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="rounded-xl border border-rule bg-paper-card p-6 shadow-editorial space-y-4"
              >
                <div className="flex items-center gap-4">
                  <Skeleton className="h-16 w-16 shrink-0 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-36" />
                    <Skeleton className="h-4 w-20 rounded" />
                  </div>
                </div>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
                <div className="border-t border-rule/70 pt-3">
                  <Skeleton className="h-4 w-36" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}
