import React from "react";
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import RelatedArticlesSection from "@/ui/news-detail/RelatedArticlesSection";
import Landing from "@/ui/news-detail/Landing";
import SEOJsonLd from "@/utils/helper/SEOJsonLd";
import { SITE_URL } from "@/utils/constants/jalna.constant";
import { transliterateSlug } from "@/utils/helper/slugify";
import { getNews, getRelatedNews } from "@/utils/services/news.services";
import { getNewsDetail } from "@/utils/services/services";

async function resolveArticle(detailSlug) {
  try {
    const detailRes = await getNewsDetail(detailSlug);
    if (detailRes?.data) return detailRes.data;
  } catch {
    // Fall through to slug scan fallback
  }
  try {
    const listRes = await getNews({ limit: 60 }, { cache: "no-store" });
    const items = listRes?.data || [];
    const normalized = decodeURIComponent(detailSlug || "").toLowerCase().trim();
    const matched = items.find(
      (item) =>
        item?._id === normalized ||
        item?.slug === normalized ||
        transliterateSlug(item?.name) === normalized
    );
    if (matched?._id) {
      const byId = await getNewsDetail(matched._id).catch(() => null);
      return byId?.data || matched;
    }
  } catch {
    // ignore
  }
  return null;
}

function toWhatsAppOgImage(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") {
    return `${SITE_URL}/images/jalna-lokjyot.png`;
  }
  const abs = rawUrl.startsWith("/") ? `${SITE_URL}${rawUrl}` : rawUrl;
  if (abs.includes("res.cloudinary.com") && abs.includes("/image/upload/")) {
    return abs
      .replace("/image/upload/", "/image/upload/f_jpg,q_80,w_1200,h_630,c_fill/")
      .replace(/\.(webp|avif|png)(\?.*)?$/i, ".jpg$2");
  }
  return abs;
}

export const generateMetadata = async ({ params }) => {
  const { list_slug, detail_slug } = await params;
  try {
    const data = await resolveArticle(detail_slug);
    if (!data) return { title: "Article Not Found" };
    const canonical = `${SITE_URL}/news/${encodeURIComponent(
      list_slug
    )}/${encodeURIComponent(data?.slug || detail_slug)}`;
    const title = data?.seoTitle || data?.name || "Article";
    const description = data?.seoDescription || data?.short_description || "";
    const ogImageUrl = toWhatsAppOgImage(data?.image);

    return {
      title,
      description,
      alternates: {
        canonical,
        languages: {
          "mr-IN": canonical,
          "en-IN": canonical,
        },
      },
      openGraph: {
        type: "article",
        url: canonical,
        title,
        description,
        publishedTime: data?.publish_date,
        modifiedTime: data?.updatedAt || data?.publish_date,
        images: [
          {
            url: ogImageUrl,
            secureUrl: ogImageUrl,
            type: ogImageUrl.endsWith(".png") ? "image/png" : "image/jpeg",
            width: 1200,
            height: 630,
            alt: data?.name || title,
          },
        ],
        siteName: "जालना लोकज्योत",
      },
      twitter: {
        card: "summary_large_image",
        site: "@jalnalokjyot",
        title,
        description,
        images: [ogImageUrl],
      },
    };
  } catch {
    return {
      title: "Article",
    };
  }
};

export default async function NewsDetail({ params }) {
  const { list_slug, detail_slug } = await params;
  let data = null;
  let relatedList = [];

  try {
    data = await resolveArticle(detail_slug);
  } catch (error) {
    console.error("Failed to fetch article detail:", error);
  }

  if (!data) {
    notFound();
  }

  try {
    const relatedRes = await getRelatedNews(data?._id || detail_slug, 6);
    relatedList = (relatedRes?.data || []).filter(
      (item) => item?._id !== data?._id && item?.slug !== detail_slug
    );
  } catch (error) {
    console.error("Failed to fetch related news:", error);
  }

  const canonical = `${SITE_URL}/news/${encodeURIComponent(
    list_slug
  )}/${encodeURIComponent(data?.slug || detail_slug)}`;

  return (
    <>
      <Container>
        <Landing data={data} listSlug={list_slug} />
      </Container>

      {relatedList.length > 0 && <RelatedArticlesSection items={relatedList} />}

      {data && (
        <>
          <SEOJsonLd
            type="NewsArticle"
            data={{
              mainEntityOfPage: {
                "@type": "WebPage",
                "@id": canonical,
              },
              headline: data?.name,
              description: data?.short_description,
              image: data?.image ? [data.image] : [],
              datePublished: data?.publish_date,
              dateModified: data?.updatedAt || data?.publish_date,
              author: {
                "@type": "Person",
                name: data?.publisher?.name || data?.author_name || "Jalna Lokjyot Desk",
              },
              publisher: {
                "@type": "Organization",
                name: "जालना लोकज्योत (Jalna Lokjyot)",
                logo: {
                  "@type": "ImageObject",
                  url: `${SITE_URL}/images/jalna-lokjyot.png`,
                },
              },
            }}
          />
          <SEOJsonLd
            type="BreadcrumbList"
            data={{
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: SITE_URL,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: data?.category?.name || "News",
                  item: `${SITE_URL}/news/${encodeURIComponent(list_slug)}`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: data?.name,
                  item: canonical,
                },
              ],
            }}
          />
        </>
      )}
    </>
  );
}
