"use client";
import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AlertCircle, Search, RefreshCw, Newspaper } from "lucide-react";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { getArticleUrl } from "@/components/news/NewsCard";
import { getNews } from "@/utils/services/news.services";
import { formatDateToReadable } from "@/utils/helper/dateFormater";

const FALLBACK_IMG = "/images/placeholders/card-placeholder.png";

export default function StyledSearch({ query = "" }) {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState(query);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  const fetchResults = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getNews(query ? { name: query } : {});
      setData(res?.data || []);
    } catch (err) {
      console.error("Error fetching search results:", err);
      setError("Unable to load search results right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (trimmed) {
      router.push(`/search?query=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/search");
    }
  };

  return (
    <section className="py-8 sm:py-12">
      <Container>
        {/* Search Header & Input */}
        <div className="mb-8 rounded-xl border border-rule bg-paper-card p-6 shadow-editorial sm:p-8">
          <h1 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
            Search News Archive
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Find local reports, breaking news, and in-depth articles from जालना लोकज्योत.
          </p>

          <form
            onSubmit={handleSubmit}
            role="search"
            className="mt-5 flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <label htmlFor="page-search-input" className="sr-only">
                Search articles
              </label>
              <input
                id="page-search-input"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by headline, topic, or keyword..."
                className="h-11 w-full rounded-lg border border-rule bg-paper pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-brand/15"
              />
            </div>
            <Button type="submit" size="lg" className="sm:w-auto">
              Search
            </Button>
          </form>
        </div>

        {/* Results Layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Sidebar Summary */}
          <aside className="lg:col-span-3">
            <div className="rounded-xl border border-rule bg-paper-card p-5 shadow-editorial">
              <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-ink-muted">
                Filter Summary
              </h2>
              <div className="flex items-center justify-between rounded-lg bg-brand-light px-3.5 py-2.5 text-sm font-semibold text-brand">
                <span>All Stories</span>
                <span className="rounded-full bg-brand px-2 py-0.5 text-xs text-white">
                  {loading ? "…" : data.length}
                </span>
              </div>
              <div className="mt-5 border-t border-rule pt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Popular Topics
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {["Jalna", "Politics", "Agriculture", "Sports", "Education"].map(
                    (topic) => (
                      <Link
                        key={topic}
                        href={`/search?query=${encodeURIComponent(topic)}`}
                        className="rounded-md border border-rule bg-paper-subtle px-2.5 py-1 text-xs font-medium text-ink-secondary transition-colors hover:border-brand hover:text-brand"
                      >
                        {topic}
                      </Link>
                    )
                  )}
                </div>
              </div>
            </div>
          </aside>

          {/* Main Results List */}
          <div className="lg:col-span-9">
            <div className="mb-4 flex items-center justify-between border-b border-rule pb-3">
              <h2 className="font-serif text-lg font-bold text-ink sm:text-xl">
                {loading
                  ? "Searching..."
                  : query
                  ? `${data.length} ${data.length === 1 ? "Result" : "Results"} for "${query}"`
                  : `Latest Stories (${data.length})`}
              </h2>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="flex flex-col gap-4 rounded-xl border border-rule bg-paper-card p-4 sm:flex-row"
                  >
                    <Skeleton className="aspect-[16/10] w-full rounded-lg sm:h-32 sm:w-52 sm:shrink-0" />
                    <div className="flex-1 space-y-2.5">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-6 w-full" />
                      <Skeleton className="h-4 w-4/5" />
                      <Skeleton className="h-3 w-28" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
                <AlertCircle className="mx-auto h-8 w-8 text-red-600" />
                <p className="mt-3 text-sm font-medium text-red-800">{error}</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={fetchResults}
                  className="mt-4"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry
                </Button>
              </div>
            ) : data.length === 0 ? (
              <div className="rounded-xl border border-rule bg-paper-card p-12 text-center shadow-editorial">
                <Newspaper className="mx-auto h-10 w-10 text-ink-faint" />
                <h3 className="mt-4 font-serif text-xl font-bold text-ink">
                  No matching stories found
                </h3>
                <p className="mt-2 text-sm text-ink-muted">
                  Try searching with a different keyword or browse our latest news.
                </p>
                <Link
                  href="/"
                  className="mt-5 inline-flex items-center rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover"
                >
                  Browse Homepage
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {data.map((item, idx) => (
                  <Link
                    key={item?._id || idx}
                    href={getArticleUrl(item)}
                    className="group flex flex-col gap-4 rounded-xl border border-rule bg-paper-card p-4 transition-all hover:border-ink/25 hover:shadow-editorial-md sm:flex-row sm:items-center"
                  >
                    <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-lg bg-paper-subtle sm:h-32 sm:w-52">
                      <Image
                        src={item?.image || FALLBACK_IMG}
                        alt={item?.name || "Search result"}
                        fill
                        sizes="(max-width: 640px) 100vw, 208px"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1.5 flex items-center gap-2">
                        {item?.category?.name && (
                          <Badge tone="brand-soft">{item.category.name}</Badge>
                        )}
                        <time
                          dateTime={item?.publish_date}
                          className="text-xs text-ink-muted"
                        >
                          {formatDateToReadable(item?.publish_date)}
                        </time>
                      </div>
                      <h3 className="line-clamp-2 font-serif text-lg font-bold leading-snug text-ink transition-colors group-hover:text-brand">
                        {item?.name}
                      </h3>
                      {item?.short_description && (
                        <p className="mt-1.5 line-clamp-2 text-sm text-ink-secondary">
                          {item.short_description}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
