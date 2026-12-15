"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ArrowRight, Sparkles, Clock } from "lucide-react";
import Container from "@/components/ui/Container";
import { getArticleUrl } from "@/components/news/NewsCard";
import { useLanguage } from "@/context/LanguageContext";
import { formatDateToReadable } from "@/utils/helper/dateFormater";

const FALLBACK_IMG = "/images/placeholders/card-placeholder.png";

export default function MostLikedNewsSection({ items = [] }) {
  const { t } = useLanguage();
  const likedList = (items || [])
    .filter((item) => Number(item?.likesCount || 0) > 0)
    .slice(0, 7);

  if (likedList.length === 0) return null;

  const [lead, ...runners] = likedList;

  return (
    <section
      aria-label="Most Liked Stories"
      className="border-t border-rule bg-paper py-12 sm:py-14"
    >
      <Container>
        {/* Section Header */}
        <div className="mb-8 flex flex-col gap-3 border-b border-rule pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              <Heart className="h-3 w-3 fill-current" aria-hidden="true" />
              {t("वाचकांची पसंती", "Reader Favorites")}
            </div>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {t("सर्वाधिक पसंतीच्या बातम्या", "Most Liked News")}
            </h2>
          </div>

          <Link
            href="/news/most-liked"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand hover:underline"
          >
            {t("सर्व पसंतीच्या बातम्या पहा", "View All Most Liked")}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Asymmetric Editorial Grid: #1 Spotlight + #2..#7 Cards */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* #1 Most Liked Spotlight */}
          {lead && (
            <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-rule bg-paper-card shadow-editorial transition-all duration-200 hover:border-rose-500/40 hover:shadow-editorial-lg lg:col-span-5">
              <Link
                href={getArticleUrl(lead)}
                className="relative aspect-[16/10] w-full overflow-hidden bg-paper-subtle"
              >
                <Image
                  src={lead.image || FALLBACK_IMG}
                  alt={lead.name || "Most liked story"}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand px-2.5 py-1 text-[11px] font-bold text-white shadow">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    #1
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold text-rose-300 backdrop-blur-sm">
                    <Heart className="h-3 w-3 fill-rose-500 text-rose-500" aria-hidden="true" />
                    {lead.likesCount}
                  </span>
                </div>
              </Link>

              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <div className="mb-2 flex items-center gap-2 text-[11px]">
                    <span className="font-bold uppercase tracking-wider text-brand">
                      {lead.category?.name || "News"}
                    </span>
                    {lead.publish_date && (
                      <span className="inline-flex items-center gap-1 text-ink-muted">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {formatDateToReadable(lead.publish_date)}
                      </span>
                    )}
                  </div>
                  <Link href={getArticleUrl(lead)}>
                    <h3 className="font-serif text-xl font-bold leading-snug text-ink transition-colors group-hover:text-brand sm:text-2xl">
                      {lead.name}
                    </h3>
                  </Link>
                  {lead.short_description && (
                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink-secondary">
                      {lead.short_description}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-rule/70 pt-3.5 text-xs">
                  <span className="font-semibold text-ink-secondary">
                    {lead.publisher?.name || lead.author_name || "Jalna Lokjyot"}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-rose-600 dark:text-rose-400">
                    <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    {lead.likesCount} {lead.likesCount === 1 ? "Like" : "Likes"}
                  </span>
                </div>
              </div>
            </article>
          )}

          {/* #2 to #7 Compact Ranked Cards */}
          {runners.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {runners.map((item, idx) => (
                <article
                  key={item._id}
                  className="group flex gap-3.5 rounded-xl border border-rule bg-paper-card p-3.5 shadow-editorial transition-all duration-150 hover:border-rose-500/40 hover:shadow-editorial-lg"
                >
                  <Link
                    href={getArticleUrl(item)}
                    className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-paper-subtle"
                  >
                    <Image
                      src={item.image || FALLBACK_IMG}
                      alt={item.name || "Story thumbnail"}
                      fill
                      sizes="96px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute left-1.5 top-1.5 rounded-md bg-black/75 px-1.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
                      #{idx + 2}
                    </span>
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="truncate text-[10px] font-bold uppercase tracking-wider text-brand">
                          {item.category?.name || "News"}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-500/10 px-2 py-0.5 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                          <Heart className="h-3 w-3 fill-current" aria-hidden="true" />
                          {item.likesCount}
                        </span>
                      </div>
                      <Link href={getArticleUrl(item)}>
                        <h3 className="line-clamp-2 font-serif text-sm font-bold leading-snug text-ink transition-colors group-hover:text-brand">
                          {item.name}
                        </h3>
                      </Link>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-ink-muted">
                      <span className="truncate">
                        {item.taluka || item.location || "Jalna"}
                      </span>
                      {item.publish_date && (
                        <span className="shrink-0">
                          {formatDateToReadable(item.publish_date)}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
