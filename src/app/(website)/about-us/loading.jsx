import React from "react";
import Container from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

export default function AboutUsLoading() {
  return (
    <div className="py-10 sm:py-14">
      <Container>
        <div className="mx-auto max-w-4xl border-b border-rule pb-10 space-y-4">
          <Skeleton className="h-5 w-32 rounded" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-5/6" />
          <Skeleton className="h-5 w-4/5" />
        </div>

        <div className="mx-auto max-w-4xl border-b border-rule py-12">
          <Skeleton className="mb-6 h-8 w-44" />
          <div className="flex flex-col gap-6 rounded-xl border border-rule bg-paper-card p-6 shadow-editorial sm:flex-row sm:p-8">
            <Skeleton className="h-64 w-52 shrink-0 self-center rounded-lg sm:self-start" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-4xl pt-12">
          <Skeleton className="mb-6 h-8 w-36" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="rounded-xl border border-rule bg-paper-card p-5 space-y-3">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}
