import React from "react";
import Container from "@/components/ui/Container";
import { Skeleton, NewsCardSkeleton } from "@/components/ui/Skeleton";

export default function ArticleDetailLoading() {
  return (
    <>
      <Container>
        <div className="mx-auto max-w-4xl py-8 sm:py-10">
          {/* Breadcrumb */}
          <div className="mb-6 flex items-center gap-2">
            <Skeleton className="h-3.5 w-12" />
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-3.5 w-44" />
          </div>

          {/* Category & Location */}
          <div className="mb-4 flex items-center gap-3">
            <Skeleton className="h-5 w-24 rounded" />
            <Skeleton className="h-4 w-28" />
          </div>

          {/* Headline */}
          <div className="space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-5/6" />
          </div>

          {/* Standfirst */}
          <div className="mt-4 space-y-2">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-3/4" />
          </div>

          {/* Byline & ShareBar */}
          <div className="mt-6 flex flex-col justify-between gap-4 border-y border-rule py-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-4 w-20" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-20 rounded-md" />
              <Skeleton className="h-8 w-20 rounded-md" />
              <Skeleton className="h-8 w-20 rounded-md" />
            </div>
          </div>

          {/* Featured Image */}
          <div className="my-8 space-y-2.5">
            <Skeleton className="aspect-[16/9] w-full rounded-xl" />
            <Skeleton className="h-3 w-1/2" />
          </div>

          {/* Prose Body */}
          <div className="mx-auto max-w-[68ch] space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <div className="pt-2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      </Container>

      {/* Related News Skeleton */}
      <div className="border-t border-rule bg-paper-card py-8 sm:py-10">
        <Container>
          <div className="mb-6 border-b-2 border-rule pb-3">
            <Skeleton className="h-7 w-40" />
            <Skeleton className="mt-2 h-4 w-64" />
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <NewsCardSkeleton />
            <NewsCardSkeleton />
            <NewsCardSkeleton />
            <NewsCardSkeleton />
          </div>
        </Container>
      </div>
    </>
  );
}
