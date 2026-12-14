import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Clock, MapPin } from "lucide-react";
import Badge from "@/components/ui/Badge";
import { formatDateToReadable, calculateReadingTime } from "@/utils/helper/dateFormater";
import { transliterateSlug } from "@/utils/helper/slugify";

const FALLBACK_IMG = "/images/placeholders/card-placeholder.png";

export function getArticleUrl(item, listSlug = "top-stories") {
  const categorySlug =
    item?.category?.slug ||
    transliterateSlug(item?.category?.name) ||
    listSlug;
  const articleSlug = item?.slug || transliterateSlug(item?.name) || item?._id;
  return `/news/${encodeURIComponent(categorySlug)}/${encodeURIComponent(articleSlug)}`;
}

export default function NewsCard({
  data,
  variant = "standard",
  priority = false,
  rank,
}) {
  if (!data) return null;
  const href = getArticleUrl(data);
  const imageSrc = data?.image || FALLBACK_IMG;
  const readMins = calculateReadingTime(data?.long_description || data?.short_description);

  if (variant === "horizontal") {
    return (
      <Link
        href={href}
        className="group flex items-start gap-3.5 rounded-lg p-2 -mx-2 transition-colors hover:bg-paper-subtle"
      >
        {typeof rank === "number" && (
          <span className="font-serif text-2xl font-bold leading-none text-brand/75 tabular-nums w-6 shrink-0 pt-0.5">
            {rank}
          </span>
        )}
        <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-md bg-paper-subtle">
          <Image
            src={imageSrc}
            alt={data?.name || "News thumbnail"}
            fill
            sizes="96px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        <div className="min-w-0 flex-1">
          {data?.category?.name && (
            <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-brand">
              {data.category.name}
            </span>
          )}
          <h3 className="line-clamp-2 font-serif text-sm font-bold leading-snug text-ink transition-colors group-hover:text-brand sm:text-[15px]">
            {data?.name || "--"}
          </h3>
          <div className="mt-1.5 flex items-center gap-2 text-xs text-ink-muted">
            <time dateTime={data?.publish_date}>
              {formatDateToReadable(data?.publish_date)}
            </time>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-rule bg-paper-card transition-all duration-200 hover:border-ink/25 hover:shadow-editorial-md">
      <Link href={href} className="relative aspect-[16/10] w-full overflow-hidden bg-paper-subtle">
        <Image
          src={imageSrc}
          alt={data?.name || "News cover"}
          fill
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {data?.category?.name && (
          <div className="absolute left-3 top-3">
            <Badge tone="brand">{data.category.name}</Badge>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <Link href={href} className="block">
          <h3 className="line-clamp-2 font-serif text-lg font-bold leading-snug text-ink transition-colors group-hover:text-brand">
            {data?.name || "--"}
          </h3>
        </Link>

        {data?.short_description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
            {data.short_description}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-rule/70 pt-3 mt-4 text-xs text-ink-muted">
          <div className="flex items-center gap-3">
            <time dateTime={data?.publish_date}>
              {formatDateToReadable(data?.publish_date)}
            </time>
            {data?.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3 text-ink-faint" aria-hidden="true" />
                {data.location}
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 text-ink-faint">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {readMins} min
          </span>
        </div>
      </div>
    </article>
  );
}
