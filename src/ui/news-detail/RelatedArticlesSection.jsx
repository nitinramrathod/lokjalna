import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Calendar, MapPin, User } from "lucide-react";
import Container from "@/components/ui/Container";
import { getArticleUrl } from "@/components/news/NewsCard";

export default function RelatedArticlesSection({ items = [] }) {
  if (!items || items.length === 0) return null;

  const lead = items[0];
  const secondary = items.slice(1, 3);
  const compact = items.slice(3, 6);

  return (
    <section className="py-12 border-t border-rule bg-paper-card">
      <Container>
        <div className="mb-8 flex items-end justify-between border-b border-rule pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand">
              Recommended For You
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
              Related Stories
            </h2>
          </div>
          <Link
            href="/news/latest"
            className="text-xs font-semibold text-brand hover:underline"
          >
            View all stories &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Lead Related Story (Large Editorial Card) */}
          {lead && (
            <article className="lg:col-span-6 group rounded-2xl border border-rule bg-paper overflow-hidden flex flex-col">
              {lead.image && (
                <Link href={getArticleUrl(lead)} className="relative block overflow-hidden aspect-[16/9]">
                  <Image
                    src={lead.image}
                    alt={lead.name || "Related story"}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </Link>
              )}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
                    <span className="px-2 py-0.5 rounded bg-brand/10 text-brand font-semibold uppercase">
                      {lead.category?.name || "News"}
                    </span>
                    {(lead.district?.name || lead.location) && (
                      <span className="inline-flex items-center gap-1 text-ink-muted">
                        <MapPin className="w-3 h-3" />
                        {lead.district?.name || lead.location}
                      </span>
                    )}
                  </div>
                  <Link href={getArticleUrl(lead)}>
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-ink group-hover:text-brand transition-colors line-clamp-2">
                      {lead.name}
                    </h3>
                  </Link>
                  {lead.short_description && (
                    <p className="text-sm text-ink-muted mt-2 line-clamp-2">
                      {lead.short_description}
                    </p>
                  )}
                </div>
                <div className="mt-4 pt-3 border-t border-rule/60 flex items-center justify-between text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    {lead.author_name || "Editorial Desk"}
                  </span>
                  {lead.publish_date && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(lead.publish_date).toLocaleDateString("en-IN")}
                    </span>
                  )}
                </div>
              </div>
            </article>
          )}

          {/* Secondary Stacked Visual Cards + Compact Headline List */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {secondary.map((item) => (
                <article
                  key={item._id}
                  className="group rounded-xl border border-rule bg-paper overflow-hidden flex flex-col"
                >
                  {item.image && (
                    <Link href={getArticleUrl(item)} className="relative block aspect-[16/10] overflow-hidden">
                      <Image
                        src={item.image}
                        alt={item.name || "Related story"}
                        fill
                        sizes="(max-width: 640px) 100vw, 25vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </Link>
                  )}
                  <div className="p-3.5 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-bold uppercase text-brand">
                        {item.category?.name || "News"}
                      </span>
                      <Link href={getArticleUrl(item)}>
                        <h3 className="font-serif text-base font-bold text-ink group-hover:text-brand line-clamp-2 mt-1">
                          {item.name}
                        </h3>
                      </Link>
                    </div>
                    <div className="mt-2 text-[11px] text-ink-muted flex items-center justify-between">
                      <span>{item.district?.name || item.location || "Maharashtra"}</span>
                      {item.publish_date && (
                        <span>{new Date(item.publish_date).toLocaleDateString("en-IN")}</span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {compact.length > 0 && (
              <div className="rounded-xl border border-rule bg-paper p-4 divide-y divide-rule">
                {compact.map((item) => (
                  <article key={item._id} className="py-2.5 first:pt-0 last:pb-0">
                    <Link
                      href={getArticleUrl(item)}
                      className="group flex items-start justify-between gap-3"
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-brand">
                          {item.category?.name || "News"}
                        </span>
                        <h4 className="font-serif text-sm font-bold text-ink group-hover:text-brand line-clamp-2">
                          {item.name}
                        </h4>
                      </div>
                      {item.publish_date && (
                        <span className="text-[11px] text-ink-muted shrink-0">
                          {new Date(item.publish_date).toLocaleDateString("en-IN")}
                        </span>
                      )}
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
