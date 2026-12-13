import React from "react";
import Container from "@/components/ui/Container";
import SliderSection from "@/ui/home/SliderSection";
import Landing from "@/ui/news-detail/Landing";
import SEOJsonLd from "@/utils/helper/SEOJsonLd";
import { getNews } from "@/utils/services/news.services";
import { getNewsDetail } from "@/utils/services/services";

export const generateMetadata = async ({ params }) => {
  const { list_slug, detail_slug } = await params;
  try {
    const { data } = await getNewsDetail(detail_slug);
    const canonical = `https://jalnalokjyot.vercel.app/news/${encodeURIComponent(
      list_slug
    )}/${detail_slug}`;

    return {
      title: data?.name || "Article",
      description: data?.short_description || "",
      alternates: {
        canonical,
      },
      openGraph: {
        type: "article",
        url: canonical,
        title: data?.name,
        description: data?.short_description,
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

  try {
    const relatedRes = await getNews();
    relatedList = (relatedRes?.data || [])
      .filter((item) => item?._id !== detail_slug)
      .slice(0, 4);
  } catch (error) {
    console.error("Failed to fetch related news:", error);
  }

  const canonical = `https://jalnalokjyot.vercel.app/news/${encodeURIComponent(
    list_slug
  )}/${detail_slug}`;

  return (
    <>
      <Container>
        <Landing data={data} listSlug={list_slug} />
      </Container>

      {relatedList.length > 0 && (
        <div className="border-t border-rule bg-paper-card">
          <SliderSection
            data={relatedList}
            section_name="Related News"
            subtitle="Continue reading more stories from जालना लोकज्योत"
          />
        </div>
      )}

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
                  url: "https://jalnalokjyot.vercel.app/images/jalna-lokjyot.png",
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
                  item: "https://jalnalokjyot.vercel.app",
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: data?.category?.name || "News",
                  item: `https://jalnalokjyot.vercel.app/news/${encodeURIComponent(list_slug)}`,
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
