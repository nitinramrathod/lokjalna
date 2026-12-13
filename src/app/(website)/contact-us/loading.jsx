import React from "react";
import Container from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

export default function ContactUsLoading() {
  return (
    <section className="py-10 sm:py-14">
      <Container>
        <div className="mb-8 border-b border-rule pb-5 space-y-3">
          <Skeleton className="h-5 w-28 rounded" />
          <Skeleton className="h-9 w-64" />
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-2.5">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
            <div className="rounded-xl border border-rule bg-paper-card p-4 shadow-editorial">
              <Skeleton className="aspect-[4/3] w-full rounded-lg" />
              <Skeleton className="mx-auto mt-3 h-3.5 w-44" />
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="space-y-5 rounded-xl border border-rule bg-paper-card p-6 shadow-editorial sm:p-8">
              <Skeleton className="h-11 w-full rounded-lg" />
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Skeleton className="h-11 w-full rounded-lg" />
                <Skeleton className="h-11 w-full rounded-lg" />
              </div>
              <Skeleton className="h-11 w-full rounded-lg" />
              <Skeleton className="h-32 w-full rounded-lg" />
              <Skeleton className="h-11 w-40 rounded-md" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
