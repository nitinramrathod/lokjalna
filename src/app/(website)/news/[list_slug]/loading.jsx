import React from "react";
import Container from "@/components/ui/Container";
import { Skeleton, NewsCardSkeleton } from "@/components/ui/Skeleton";

export default function CategoryLoading() {
  return (
    <>
      <section className="border-b border-rule bg-paper-card py-8 sm:py-10">
        <Container>
          <div className="mb-4 flex items-center gap-2">
            <Skeleton className="h-3.5 w-12" />
            <Skeleton className="h-3.5 w-24" />
          </div>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2.5">
              <Skeleton className="h-9 w-56" />
              <Skeleton className="h-4 w-80 max-w-full" />
            </div>
            <Skeleton className="h-6 w-20 rounded" />
          </div>
        </Container>
      </section>

      <section className="py-8 sm:py-12">
        <Container className="space-y-10">
          {/* Featured Lead Story Card */}
          <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-rule bg-paper-card shadow-editorial lg:grid-cols-12">
            <Skeleton className="aspect-[16/10] w-full rounded-none lg:col-span-7 lg:min-h-[320px]" />
            <div className="flex flex-col justify-center space-y-3 p-6 sm:p-8 lg:col-span-5">
              <div className="flex gap-2">
                <Skeleton className="h-5 w-20 rounded" />
                <Skeleton className="h-5 w-20 rounded" />
              </div>
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-4/5" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3.5 w-36 pt-2" />
            </div>
          </div>

          {/* 3-Column Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <NewsCardSkeleton />
            <NewsCardSkeleton />
            <NewsCardSkeleton />
          </div>
        </Container>
      </section>
    </>
  );
}
