import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Calendar, ChevronRight, Clock, MapPin } from "lucide-react";
import Badge from "@/components/ui/Badge";
import AuthorAvatar from "@/components/news/AuthorAvatar";
import ArticleEngagementBar from "@/components/news/ArticleEngagementBar";
import ArticleViewTracker from "./ArticleViewTracker";
import ShareBar from "./ShareBar";
import ReadAloudButton from "./ReadAloudButton";
import ArticleBodyReader from "./ArticleBodyReader";
import ReportCorrectionModal from "./ReportCorrectionModal";
import { sanitizeArticleHtml } from "@/utils/helper/sanitizeHtml";
import { SITE_URL } from "@/utils/constants/jalna.constant";
import {
  formatDateWithDay,
  calculateReadingTime,
} from "@/utils/helper/dateFormater";

const CONTENT_LABELS = {
  opinion: { text: "Opinion / Editorial" },
  press_release: { text: "Press Release" },
  sponsored: { text: "Sponsored" },
};

const FALLBACK_IMG = "/images/placeholders/card-placeholder.png";

export default function Landing({ data, listSlug = "local-news" }) {
  if (!data) {
    return (
      <div className="mx-auto max-w-3xl py-20 text-center">
        <h1 className="font-serif text-2xl font-bold text-ink">Article not found</h1>
        <p className="mt-2 text-sm text-ink-muted">
          The story you are looking for may have been moved or removed.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    );
  }

  const readMins = calculateReadingTime(
    data?.long_description || data?.short_description
  );
  const categoryName = data?.category?.name || "News";
  const authorName = data?.publisher?.name || data?.author_name;
  const authorHref = data?.publisher?._id
    ? `/news/author-news?author_id=${data.publisher._id}&name=${encodeURIComponent(
        data.publisher.name || ""
      )}`
    : null;
  const canonicalUrl = `${SITE_URL}/news/${encodeURIComponent(
    listSlug
  )}/${encodeURIComponent(data?.slug || data?._id)}`;
  const sanitizedHtml = sanitizeArticleHtml(data?.long_description || "");
  const labelMeta = CONTENT_LABELS[data?.contentLabel];

  return (
    <article className="mx-auto max-w-4xl py-8 sm:py-10">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink-muted"
      >
        <Link href="/" className="transition-colors hover:text-brand">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link
          href={`/news/${encodeURIComponent(listSlug)}`}
          className="transition-colors hover:text-brand"
        >
          {categoryName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="line-clamp-1 max-w-[220px] text-ink-secondary sm:max-w-sm">
          {data?.name}
        </span>
      </nav>

      {/* Category & Meta Header */}
      <ArticleViewTracker newsId={data?._id} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="brand">{categoryName}</Badge>
          {labelMeta && <Badge tone="neutral">{labelMeta.text}</Badge>}
          {(data?.subDistrict?.name || data?.district?.name || data?.location) && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-secondary">
              <MapPin className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
              {[data?.subDistrict?.name, data?.district?.name, data?.state?.name]
                .filter(Boolean)
                .join(", ") || data.location}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ReadAloudButton
            headline={data?.name}
            summary={data?.short_description}
            htmlBody={data?.long_description}
          />
          <ArticleEngagementBar
            newsId={data?._id}
            initialLikes={data?.likesCount || 0}
            initialBookmarks={data?.bookmarksCount || 0}
          />
        </div>
      </div>

      {/* Headline */}
      <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-[44px] lg:leading-[1.15]">
        {data?.name}
      </h1>

      {/* Standfirst / Short Description */}
      {data?.short_description && (
        <p className="mt-4 text-lg leading-relaxed text-ink-secondary sm:text-xl">
          {data.short_description}
        </p>
      )}

      {/* Byline & Share */}
      <div className="mt-6 flex flex-col justify-between gap-4 border-y border-rule py-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-muted sm:text-sm">
          {authorName && (
            <div className="inline-flex items-center gap-2 font-semibold text-ink">
              <AuthorAvatar
                name={authorName}
                image={data?.publisher?.image}
                size="sm"
              />
              {authorHref ? (
                <Link href={authorHref} className="hover:text-brand hover:underline">
                  {authorName}
                </Link>
              ) : (
                <span>{authorName}</span>
              )}
            </div>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-ink-faint" aria-hidden="true" />
            <time dateTime={data?.publish_date}>
              {formatDateWithDay(data?.publish_date)}
            </time>
          </span>
          {data?.updatedAt && data?.updatedAt !== data?.publish_date && (
            <span className="text-[11px] text-ink-muted">
              (Updated: {formatDateWithDay(data.updatedAt)})
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-ink-faint" aria-hidden="true" />
            {readMins} min read
          </span>
        </div>

        <ShareBar title={data?.name} url={canonicalUrl} />
      </div>

      {/* Featured Image */}
      <figure className="my-8">
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-paper-subtle shadow-editorial">
          <Image
            src={data?.image || FALLBACK_IMG}
            alt={data?.name || "Article cover"}
            fill
            priority
            sizes="(max-width: 896px) 100vw, 896px"
            className="object-cover"
          />
        </div>
        {(data?.name || data?.photoCredit) && (
          <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
            <span>
              {data?.name}
              {data?.location ? ` — ${data.location}` : ""}
            </span>
            {data?.photoCredit && <span>Photo Credit: {data.photoCredit}</span>}
          </figcaption>
        )}
      </figure>

      {/* Article Body */}
      <div className="mx-auto max-w-[68ch]">
        <ArticleBodyReader
          sanitizedHtml={sanitizedHtml}
          sourceInfo={data?.sourceInfo}
        />

        {/* Correction & Feedback */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-6">
          <p className="text-xs text-ink-muted">
            Notice a factual error or missing attribution? Let our editorial desk know.
          </p>
          <ReportCorrectionModal newsId={data?._id} articleTitle={data?.name} />
        </div>

        {/* Tags */}
        {data?.tags?.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-rule pt-6">
            <span className="mr-1 text-xs font-bold uppercase tracking-wider text-ink-muted">
              Topics:
            </span>
            {data.tags.map((item, index) => (
              <Link
                key={`${item?.name}-${index}`}
                href={`/search?query=${encodeURIComponent(item?.name || "")}`}
                className="rounded-full border border-rule bg-paper-subtle px-3 py-1 text-xs font-medium text-ink-secondary transition-colors hover:border-brand hover:text-brand"
              >
                #{item?.name}
              </Link>
            ))}
          </div>
        )}

        {/* Author / Reporter Card */}
        {authorName && (
          <div className="mt-10 rounded-2xl border border-rule bg-paper-card p-5 shadow-editorial sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                {authorHref ? (
                  <Link href={authorHref} className="shrink-0">
                    <AuthorAvatar
                      name={authorName}
                      image={data?.publisher?.image}
                      size="lg"
                      className="transition-transform hover:scale-105 hover:border-brand"
                    />
                  </Link>
                ) : (
                  <AuthorAvatar
                    name={authorName}
                    image={data?.publisher?.image}
                    size="lg"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand">
                      Reported By
                    </span>
                    {data?.publisher?.role && (
                      <Badge tone="neutral" className="capitalize">
                        {data.publisher.role === "publisher" ? "Writer" : data.publisher.role}
                      </Badge>
                    )}
                  </div>
                  {authorHref ? (
                    <Link
                      href={authorHref}
                      className="mt-1 block font-serif text-lg font-bold text-ink transition-colors hover:text-brand"
                    >
                      {authorName}
                    </Link>
                  ) : (
                    <h3 className="mt-1 font-serif text-lg font-bold text-ink">
                      {authorName}
                    </h3>
                  )}
                  {data?.publisher?.bio && (
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
                      {data.publisher.bio}
                    </p>
                  )}
                </div>
              </div>

              {authorHref && (
                <Link
                  href={authorHref}
                  className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-rule bg-paper-subtle px-3.5 py-2 text-xs font-semibold text-brand transition-colors hover:border-brand hover:bg-brand hover:text-white sm:self-center"
                >
                  <span>View all news &amp; articles</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        )}

        <div className="mt-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to all stories
          </Link>
        </div>
      </div>
    </article>
  );
}
