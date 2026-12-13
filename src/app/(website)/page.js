import React from "react";
import CardsSection from "@/ui/home/CardsSection";
import Landing from "@/ui/home/Landing";
import LandingNavigation from "@/ui/home/LandingNavigation";
import BreakingTicker from "@/ui/home/BreakingTicker";
import SEOJsonLd from "@/utils/helper/SEOJsonLd";
import { getNews } from "@/utils/services/news.services";

export const revalidate = 60;

export default async function Home() {
  let newsList = [];
  try {
    const res = await getNews({}, { next: { revalidate: 60 } });
    newsList = res?.data || [];
  } catch (error) {
    console.error("Failed to fetch homepage news:", error);
  }

  const breaking = newsList[0];
  const trending = newsList.slice(1, 5);
  const topStories = newsList.slice(5, 9);
  const localNews = newsList.slice(9, 13);
  const moreStories = newsList.slice(13, 17);

  return (
    <>
      <BreakingTicker items={newsList.slice(0, 8)} />
      <LandingNavigation />
      <Landing data={breaking} trending={trending} />

      {topStories.length > 0 && (
        <div className="border-t border-rule bg-paper-card">
          <CardsSection
            data={topStories}
            section_name="Top Stories"
            subtitle="Important developments shaping Maharashtra and beyond"
            href="/news/world-news"
          />
        </div>
      )}

      {localNews.length > 0 && (
        <div className="border-t border-rule bg-paper">
          <CardsSection
            data={localNews}
            section_name="Local News"
            subtitle="Ground reports from Jalna district and surrounding talukas"
            href="/news/local-news"
          />
        </div>
      )}

      {moreStories.length > 0 && (
        <div className="border-t border-rule bg-paper-card">
          <CardsSection
            data={moreStories}
            section_name="Featured &amp; Sports"
            subtitle="In-depth features, sports, and community stories"
          />
        </div>
      )}

      {newsList.length === 0 && (
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <h2 className="font-serif text-2xl font-bold text-ink">
            Stories are loading from the newsroom
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Please refresh in a moment to view the latest headlines from जालना लोकज्योत.
          </p>
        </div>
      )}

      <SEOJsonLd
        type="WebSite"
        data={{
          name: "जालना लोकज्योत (Jalna Lokjyot)",
          url: "https://jalnalokjyot.vercel.app",
          description:
            "Trusted source for local and global news in Marathi and English.",
          potentialAction: {
            "@type": "SearchAction",
            target:
              "https://jalnalokjyot.vercel.app/search?query={search_term_string}",
            "query-input": "required name=search_term_string",
          },
          publisher: {
            "@type": "Organization",
            name: "Jalna Lokjyot",
            url: "https://jalnalokjyot.vercel.app",
            logo: {
              "@type": "ImageObject",
              url: "https://jalnalokjyot.vercel.app/images/jalna-lokjyot.png",
            },
          },
        }}
      />
    </>
  );
}
