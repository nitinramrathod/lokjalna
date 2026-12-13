import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Clock, MapPin, ArrowUpRight } from "lucide-react";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";
import TrendingSection from "./TrendingSection";
import { getArticleUrl } from "@/components/news/NewsCard";
import {
  formatDateToReadable,
  calculateReadingTime,
} from "@/utils/helper/dateFormater";

const FALLBACK_IMG = "/images/placeholders/card-placeholder.png";

export default function Landing({ data, trending }) {
  if (!data && (!trending || trending.length === 0)) {
    return null;
  }

  const leadHref = data ? getArticleUrl(data, "trending") : "/";
  const readMins = calculateReadingTime(
    data?.long_description || data?.short_description
  );

  return (
    <section className="py-8 sm:py-10">
      <Container>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Lead Editorial Story */}
          {data && (
            <div className="lg:col-span-8">
              <div className="mb-4 flex items-center justify-between border-b-2 border-brand pb-2">
                <span className="text-xs font-bold uppercase tracking-widest text-brand">
                  Lead Story
                </span>
                {data?.category?.name && (
                  <Badge tone="brand-soft">{data.category.name}</Badge>
                )}
              </div>

              <article className="group">
                <Link
                  href={leadHref}
                  className="relative block aspect-[16/9] w-full overflow-hidden rounded-xl bg-paper-subtle shadow-editorial"
                >
                  <Image
                    src={data?.image || FALLBACK_IMG}
                    alt={data?.name || "Featured story"}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                </Link>

                <div className="mt-5">
                  {data?.tags?.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-2">
                      {data.tags.slice(0, 4).map((tag, idx) => (
                        <Badge key={`${tag?.name}-${idx}`} tone="saffron">
                          {tag?.name}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <Link href={leadHref} className="block">
                    <h1 className="font-serif text-2xl font-bold leading-tight tracking-tight text-ink transition-colors group-hover:text-brand sm:text-3xl lg:text-[38px] lg:leading-[1.18]">
                      {data?.name}
                    </h1>
                  </Link>

                  {data?.short_description && (
                    <p className="mt-3 line-clamp-3 text-base leading-relaxed text-ink-secondary sm:text-lg">
                      {data.short_description}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-3 text-xs font-medium text-ink-muted sm:text-sm">
                    <div className="flex flex-wrap items-center gap-3">
                      {data?.author_name && (
                        <span className="font-semibold text-ink">
                          By {data.author_name}
                        </span>
                      )}
                      <time dateTime={data?.publish_date}>
                        {formatDateToReadable(data?.publish_date)}
                      </time>
                      {data?.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                          {data.location}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {readMins} min read
                      </span>
                    </div>

                    <Link
                      href={leadHref}
                      className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                    >
                      Read full story
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            </div>
          )}

          {/* Trending / Most Read Sidebar */}
          <div className="lg:col-span-4">
            <TrendingSection data={trending} />
          </div>
        </div>
      </Container>
    </section>
  );
}
