import React from "react";
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import RelatedArticlesSection from "@/ui/news-detail/RelatedArticlesSection";
import Landing from "@/ui/news-detail/Landing";
import SEOJsonLd from "@/utils/helper/SEOJsonLd";
import { SITE_URL } from "@/utils/constants/jalna.constant";
import { getRelatedNews } from "@/utils/services/news.services";
import { getNewsDetail } from "@/utils/services/services";

export const generateMetadata = async ({ params }) => {
  const { list_slug, detail_slug } = await params;
  try {
    const { data } = await getNewsDetail(detail_slug);
    if (!data) return { title: "Article Not Found" };
    const canonical = `${SITE_URL}/news/${encodeURIComponent(
      list_slug
    )}/${encodeURIComponent(data?.slug || detail_slug)}`;
    const title = data?.seoTitle || data?.name || "Article";
    const description = data?.seoDescription || data?.short_description || "";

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
        images: data?.image
          ? [
              {
                url: data.image,
                width: 1200,
                height: 630,
                alt: data?.name,
              },
            ]
          : undefined,
        siteName: "जालना लोकज्योत",
      },
      twitter: {
        card: "summary_large_image",
        site: "@jalnalokjyot",
        title: data?.name,
        description: data?.short_description,
        images: data?.image ? [data.image] : undefined,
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
    const detailRes = await getNewsDetail(detail_slug);
    data = detailRes?.data || null;
  } catch (error) {
    console.error("Failed to fetch article detail:", error);
  }

  if (!data) {
    notFound();
  }

  try {
    const relatedRes = await getRelatedNews(detail_slug, 6);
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
