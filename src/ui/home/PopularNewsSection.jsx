import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Flame, TrendingUp } from "lucide-react";
import Container from "@/components/ui/Container";
import { getArticleUrl } from "@/components/news/NewsCard";

export default function PopularNewsSection({ popular = [], latest = [] }) {
  if (popular.length === 0 && latest.length === 0) return null;

  return (
    <section className="py-12 bg-paper-card border-t border-rule">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Latest Chronological Feed (7 cols) */}
          <div className="lg:col-span-7">
            <div className="flex items-end justify-between border-b border-rule pb-3 mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-brand">
                  Just In
                </span>
                <h2 className="font-serif text-2xl font-bold text-ink mt-0.5">
                  Latest News
                </h2>
              </div>
              <Link href="/news/latest" className="text-xs font-semibold text-brand hover:underline">
                All Latest &rarr;
              </Link>
            </div>

            <div className="divide-y divide-rule">
              {latest.slice(0, 5).map((item) => (
                <article key={item._id} className="py-4 first:pt-0 last:pb-0 flex gap-4 group">
                  {item.image && (
                    <Link
                      href={getArticleUrl(item)}
                      className="relative w-28 h-20 sm:w-36 sm:h-24 rounded-lg overflow-hidden shrink-0 bg-paper-subtle"
                    >
                      <Image
                        src={item.image}
                        alt={item.name || "Latest news"}
                        fill
                        sizes="(max-width: 640px) 112px, 144px"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </Link>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-[11px] mb-1">
                      <span className="font-bold uppercase text-brand">
                        {item.category?.name || "News"}
                      </span>
                      {item.publish_date && (
                        <span className="text-ink-muted">
                          &middot; {new Date(item.publish_date).toLocaleDateString("en-IN")}
                        </span>
                      )}
                    </div>
                    <Link href={getArticleUrl(item)}>
                      <h3 className="font-serif text-base sm:text-lg font-bold text-ink group-hover:text-brand line-clamp-2">
                        {item.name}
                      </h3>
                    </Link>
                    {item.short_description && (
                      <p className="text-xs text-ink-muted mt-1 line-clamp-1 hidden sm:block">
                        {item.short_description}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Most Read / Popular Ranked List (5 cols) */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-rule bg-paper p-6">
              <div className="flex items-center justify-between border-b border-rule pb-3 mb-5">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-brand" />
                  <h2 className="font-serif text-xl font-bold text-ink">
                    Most Read
                  </h2>
                </div>
                <TrendingUp className="w-4 h-4 text-ink-muted" />
              </div>

              <ol className="space-y-4">
                {popular.slice(0, 5).map((item, idx) => (
                  <li key={item._id} className="flex items-start gap-3.5 group">
                    <span className="font-serif text-2xl font-bold text-brand/40 group-hover:text-brand leading-none w-6 shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted block">
                        {item.category?.name || "News"}
                      </span>
                      <Link href={getArticleUrl(item)}>
                        <h3 className="font-serif text-sm sm:text-base font-bold text-ink group-hover:text-brand line-clamp-2">
                          {item.name}
                        </h3>
                      </Link>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
