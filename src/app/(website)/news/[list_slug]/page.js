import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight, Newspaper } from "lucide-react";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";
import NewsCard, { getArticleUrl } from "@/components/news/NewsCard";
import AuthorAvatar from "@/components/news/AuthorAvatar";
import NewsListFilters from "@/ui/news-list/NewsListFilters";
import SEOJsonLd from "@/utils/helper/SEOJsonLd";
import { getNews } from "@/utils/services/news.services";
import { getDistricts } from "@/utils/services/location.services";
import { BASE_URL_V1 } from "@/utils/services/dashboard.services";
import { formatDateToReadable } from "@/utils/helper/dateFormater";
import { JALNA_TALUKA_MAP, JALNA_TALUKAS, SITE_URL } from "@/utils/constants/jalna.constant";

const FALLBACK_IMG = "/images/placeholders/card-placeholder.png";

async function fetchCategoriesList() {
  try {
    const res = await fetch(`${BASE_URL_V1}/category`, { cache: "no-store" });
    if (!res.ok) return [];
    const json = await res.json();
    return json?.data || [];
  } catch {
    return [];
  }
}

async function fetchPublicWriterById(authorId) {
  if (!authorId) return null;
  try {
    const res = await fetch(`${BASE_URL_V1}/users/writers`, { cache: "no-store" });
    if (!res.ok) return null;
    const json = await res.json();
    const writers = json?.data || [];
    return writers.find((w) => String(w._id) === String(authorId)) || null;
  } catch {
    return null;
  }
}

function getCategoryMeta(listSlug, { authorName, districtName, categoryName }) {
  const taluka = JALNA_TALUKA_MAP[String(listSlug || "").toLowerCase()];
  if (taluka) {
    return {
      title: `${taluka.nameMr} (${taluka.nameEn}) बातम्या`,
      seoTitle: taluka.seoTitle,
      description: taluka.seoDescription,
      taluka,
    };
  }
  if (listSlug === "most-liked") {
    return {
      title: "Most Liked News",
      description: "सर्वाधिक वाचक पसंती मिळालेल्या बातम्या आणि विशेष अहवाल.",
    };
  }
  if (listSlug === "latest") {
    return {
      title: "Latest News",
      description: "Real-time headlines and breaking stories as they happen.",
    };
  }
  if (listSlug === "districts") {
    return {
      title: districtName ? `${districtName} District News` : "District & Regional News",
      description: districtName
        ? `Verified news, civic updates, and reports from ${districtName} district.`
        : "Explore local and regional reporting across districts and talukas.",
    };
  }
  if (listSlug === "category") {
    return {
      title: categoryName || "News by Category",
      description: categoryName
        ? `Latest stories and analysis in ${categoryName}.`
        : "Browse curated editorial desks and news categories.",
    };
  }
  if (listSlug === "articles") {
    return {
      title: "Articles & Opinion",
      description: "In-depth features, editorials, and expert commentary.",
    };
  }
  if (listSlug === "local-news") {
    return {
      title: "Local News",
      description:
        "Breaking local stories, civic updates, and ground reports from Jalna district and surrounding areas.",
    };
  }
  if (listSlug === "author-news") {
    return {
      title: authorName ? `Published by ${authorName}` : "Author Archive",
      description: `Articles and reports written by ${authorName || "our journalist"}.`,
    };
  }
  if (listSlug === "world-news") {
    return {
      title: "World & National News",
      description:
        "Major national and international developments, policy decisions, and global affairs.",
    };
  }
  const formatted = decodeURIComponent(listSlug || "News")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    title: formatted,
    description: `Latest news and updates in ${formatted} from जालना लोकज्योत.`,
  };
}

export async function generateMetadata({ params, searchParams }) {
  const { list_slug } = await params;
  const { name, districtName, categoryName } = await searchParams;
  const meta = getCategoryMeta(list_slug, {
    authorName: name,
    districtName,
    categoryName,
  });
  const canonical = `${SITE_URL}/news/${encodeURIComponent(list_slug)}`;

  return {
    title: meta.seoTitle || meta.title,
    description: meta.description,
    alternates: {
      canonical,
      languages: {
        "mr-IN": canonical,
        "en-IN": canonical,
      },
    },
    openGraph: {
      title: meta.seoTitle || `${meta.title} | जालना लोकज्योत`,
      description: meta.description,
      url: canonical,
      type: "website",
    },
  };
}

export default async function NewsList({ params, searchParams }) {
  const { list_slug } = await params;
  const {
    author_id,
    name,
    districtId,
    districtName,
    categoryId,
    categoryName,
    sort = "latest",
    page = "1",
  } = await searchParams;

  const currentPage = Math.max(1, Number(page) || 1);
  const [districts, categories, writerProfile] = await Promise.all([
    getDistricts().catch(() => []),
    fetchCategoriesList(),
    author_id ? fetchPublicWriterById(author_id) : Promise.resolve(null),
  ]);

  const queryParams = { limit: 15, page: currentPage, sort };
  const talukaMatch = JALNA_TALUKA_MAP[String(list_slug || "").toLowerCase()];

  if (author_id) {
    queryParams.publisher = author_id;
  } else if (list_slug === "most-liked") {
    queryParams.sort = "most_liked";
    queryParams.minLikes = 1;
  } else if (talukaMatch) {
    queryParams.taluka = talukaMatch.nameEn;
  } else if (list_slug === "districts" && districtId) {
    queryParams.district = districtId;
  } else if (list_slug === "category" && categoryId) {
    queryParams.category = categoryId;
  } else if (list_slug === "articles") {
    queryParams.type = "article";
  } else if (list_slug === "local-news") {
    queryParams.placement = "local_news";
  } else if (list_slug === "world-news") {
    queryParams.placement = "world_news";
  } else if (!["latest", "districts", "category"].includes(list_slug)) {
    const normalizedSlug = decodeURIComponent(list_slug).toLowerCase().replace(/-/g, " ");
    const matchedCat = categories.find(
      (c) => c.name?.toLowerCase() === normalizedSlug
    );
    if (matchedCat) {
      queryParams.category = matchedCat._id;
    } else {
      queryParams.name = normalizedSlug;
    }
  }

  let articles = [];
  let pagination = { page: currentPage, pages: 1, total: 0 };
  try {
    const res = await getNews(queryParams);
    articles = res?.data || [];
    if (res?.pagination) pagination = res.pagination;
    // Fallback if no stories explicitly pinned to local_news or world_news yet
    if (articles.length === 0 && queryParams.placement) {
      const fallbackParams = { ...queryParams };
      delete fallbackParams.placement;
      if (list_slug === "local-news") fallbackParams.location = "Jalna";
      const fallbackRes = await getNews(fallbackParams);
      articles = fallbackRes?.data || [];
      if (fallbackRes?.pagination) pagination = fallbackRes.pagination;
    }
  } catch (error) {
    console.error("Failed to fetch news list:", error);
  }

  const resolvedAuthor = writerProfile || articles[0]?.publisher || null;
  const resolvedAuthorName = resolvedAuthor?.name || name || "";

  const meta = getCategoryMeta(list_slug, {
    authorName: resolvedAuthorName,
    districtName,
    categoryName,
  });
  const leadStory = articles[0];
  const restStories = articles.slice(1);
  const canonical = `${SITE_URL}/news/${encodeURIComponent(list_slug)}`;

  const buildPageHref = (targetPage) => {
    const qs = new URLSearchParams({
      ...(author_id ? { author_id } : {}),
      ...(resolvedAuthorName ? { name: resolvedAuthorName } : {}),
      ...(districtId ? { districtId } : {}),
      ...(districtName ? { districtName } : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(categoryName ? { categoryName } : {}),
      ...(sort && sort !== "latest" ? { sort } : {}),
      page: String(targetPage),
    });
    return `/news/${encodeURIComponent(list_slug)}?${qs.toString()}`;
  };

  return (
    <>
      <section className="border-b border-rule bg-paper-card py-8 sm:py-10">
        <Container>
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-1.5 text-xs font-medium text-ink-muted"
          >
            <Link href="/" className="hover:text-brand">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="text-ink-secondary">{meta.title}</span>
          </nav>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-6">
            {author_id ? (
              <div className="flex items-start gap-4 sm:items-center">
                <AuthorAvatar
                  name={resolvedAuthorName || "Writer"}
                  image={resolvedAuthor?.image}
                  size="xl"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-brand">
                      Journalist Profile
                    </span>
                    {resolvedAuthor?.role && (
                      <Badge tone="neutral" className="capitalize">
                        {resolvedAuthor.role === "publisher"
                          ? "Writer"
                          : resolvedAuthor.role}
                      </Badge>
                    )}
                  </div>
                  <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight text-ink sm:text-4xl">
                    {resolvedAuthorName || meta.title}
                  </h1>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
                    {resolvedAuthor?.bio || meta.description}
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  {meta.title}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
                  {meta.description}
                </p>
              </div>
            )}
            <Badge tone="neutral" className="self-start sm:self-auto shrink-0">
              {pagination.total || articles.length}{" "}
              {(pagination.total || articles.length) === 1 ? "Story" : "Stories"}
            </Badge>
          </div>

          <NewsListFilters
            listSlug={list_slug}
            districts={districts}
            categories={categories}
            selectedDistrictId={districtId || ""}
            selectedCategoryId={categoryId || ""}
            authorId={author_id || ""}
            authorName={resolvedAuthorName}
            sort={sort}
          />
        </Container>
      </section>

      <section className="py-8 sm:py-12">
        <Container>
          {articles.length === 0 ? (
            <div className="rounded-xl border border-rule bg-paper-card p-12 text-center shadow-editorial">
              <Newspaper className="mx-auto h-10 w-10 text-ink-faint" aria-hidden="true" />
              <h2 className="mt-4 font-serif text-xl font-bold text-ink">
                No stories found
              </h2>
              <p className="mt-2 text-sm text-ink-muted">
                There are currently no published stories matching this filter.
              </p>
              <Link
                href="/"
                className="mt-6 inline-flex items-center rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover"
              >
                Return to Home
              </Link>
            </div>
          ) : (
            <div className="space-y-10">
              {leadStory && (
                <article className="group grid grid-cols-1 overflow-hidden rounded-xl border border-rule bg-paper-card shadow-editorial lg:grid-cols-12">
                  <Link
                    href={getArticleUrl(leadStory, list_slug)}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-paper-subtle lg:col-span-7 lg:aspect-auto lg:min-h-[320px]"
                  >
                    <Image
                      src={leadStory?.image || FALLBACK_IMG}
                      alt={leadStory?.name || "Featured story"}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-5">
                    <div className="mb-3 flex items-center gap-2">
                      <Badge tone="brand">Featured</Badge>
                      {leadStory?.category?.name && (
                        <Badge tone="neutral">{leadStory.category.name}</Badge>
                      )}
                    </div>
                    <Link href={getArticleUrl(leadStory, list_slug)}>
                      <h2 className="font-serif text-2xl font-bold leading-snug text-ink transition-colors group-hover:text-brand sm:text-3xl">
                        {leadStory?.name}
                      </h2>
                    </Link>
                    {leadStory?.short_description && (
                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
                        {leadStory.short_description}
                      </p>
                    )}
                    <div className="mt-5 flex items-center gap-3 text-xs text-ink-muted">
                      {leadStory?.author_name && (
                        <span className="font-semibold text-ink">
                          {leadStory.author_name}
                        </span>
                      )}
                      <time dateTime={leadStory?.publish_date}>
                        {formatDateToReadable(leadStory?.publish_date)}
                      </time>
                    </div>
                  </div>
                </article>
              )}

              {restStories.length > 0 && (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {restStories.map((item, idx) => (
                    <NewsCard key={item?._id || idx} data={item} />
                  ))}
                </div>
              )}

              {pagination.pages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="flex items-center justify-between border-t border-rule pt-6"
                >
                  <Link
                    href={currentPage > 1 ? buildPageHref(currentPage - 1) : "#"}
                    aria-disabled={currentPage <= 1}
                    className={`rounded-md border px-4 py-2 text-xs font-semibold ${
                      currentPage <= 1
                        ? "pointer-events-none border-rule text-ink-faint"
                        : "border-rule bg-paper-card text-ink hover:border-brand hover:text-brand"
                    }`}
                  >
                    ← Previous
                  </Link>
                  <span className="text-xs font-medium text-ink-muted">
                    Page {currentPage} of {pagination.pages}
                  </span>
                  <Link
                    href={
                      currentPage < pagination.pages
                        ? buildPageHref(currentPage + 1)
                        : "#"
                    }
                    aria-disabled={currentPage >= pagination.pages}
                    className={`rounded-md border px-4 py-2 text-xs font-semibold ${
                      currentPage >= pagination.pages
                        ? "pointer-events-none border-rule text-ink-faint"
                        : "border-rule bg-paper-card text-ink hover:border-brand hover:text-brand"
                    }`}
                  >
                    Next →
                  </Link>
                </nav>
              )}

              {/* Taluka Cross-Linking */}
              <div className="rounded-xl border border-rule bg-paper-card p-5">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-ink-muted">
                  जालना जिल्हा तालुका बातम्या (Jalna Talukas)
                </p>
                <div className="flex flex-wrap gap-2">
                  {JALNA_TALUKAS.map((t) => (
                    <Link
                      key={t.slug}
                      href={`/news/${t.slug}`}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                        list_slug === t.slug
                          ? "bg-brand text-white"
                          : "border border-rule bg-paper text-ink-secondary hover:border-brand hover:text-brand"
                      }`}
                    >
                      {t.nameMr} ({t.nameEn})
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Container>
      </section>

      <SEOJsonLd
        type="BreadcrumbList"
        data={{
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: meta.title, item: canonical },
          ],
        }}
      />

      <SEOJsonLd
        type="CollectionPage"
        data={{
          name: `${meta.title} - Jalna Lokjyot`,
          url: canonical,
          description: meta.description,
          publisher: {
            "@type": "Organization",
            name: "Jalna Lokjyot",
            logo: {
              "@type": "ImageObject",
              url: `${SITE_URL}/images/jalna-lokjyot.png`,
            },
          },
        }}
      />
    </>
  );
}
