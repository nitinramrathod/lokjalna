import React from "react";
import Landing from "@/ui/home/Landing";
import LandingNavigation from "@/ui/home/LandingNavigation";
import BreakingTicker from "@/ui/home/BreakingTicker";
import PopularNewsSection from "@/ui/home/PopularNewsSection";
import RegionalNewsExplorer from "@/ui/home/RegionalNewsExplorer";
import CategoryShowcaseSection from "@/ui/home/CategoryShowcaseSection";
import PostNewsBanner from "@/ui/home/PostNewsBanner";
import AdSlot from "@/ui/home/AdSlot";
import NewsletterBanner from "@/ui/home/NewsletterBanner";
import SEOJsonLd from "@/utils/helper/SEOJsonLd";
import { getNews } from "@/utils/services/news.services";

export const revalidate = 60;

export default async function Home() {
  let newsList = [];
  let popularList = [];

  try {
    const [latestRes, popularRes] = await Promise.all([
      getNews({ limit: 30 }, { next: { revalidate: 60 } }),
      getNews({ sort: "popular", limit: 6 }, { next: { revalidate: 60 } }).catch(() => ({
        data: [],
      })),
    ]);
    newsList = latestRes?.data || [];
    popularList = popularRes?.data?.length ? popularRes.data : newsList.slice(0, 5);
  } catch (error) {
    console.error("Failed to fetch homepage news:", error);
  }

  const breakingItems = newsList.filter((item) => item.isBreaking);
  const tickerItems = breakingItems.length > 0 ? breakingItems : newsList.slice(0, 8);

  const heroPinned = newsList.filter(
    (item) => item.placements?.includes("hero") || item.isFeatured
  );
  const heroFallback = newsList.filter(
    (item) => !item.placements?.includes("hero") && !item.isFeatured
  );
  const heroStories = [...heroPinned, ...heroFallback].slice(0, 10);
  const leadHeroId = heroStories[0]?._id;

  const trendingPinned = newsList.filter(
    (item) => item._id !== leadHeroId && item.placements?.includes("trending")
  );
  const trendingFallback = newsList.filter(
    (item) => item._id !== leadHeroId && !item.placements?.includes("trending")
  );
  const trending = [...trendingPinned, ...trendingFallback].slice(0, 4);

  const latestPinned = newsList.filter((item) => item.placements?.includes("latest"));
  const latestFallback = newsList.filter((item) => !item.placements?.includes("latest"));
  const latestFeed = [...latestPinned, ...latestFallback].slice(0, 6);

  const regionalPinned = newsList.filter((item) => item.placements?.includes("regional"));
  const regionalFallback = newsList.filter((item) => !item.placements?.includes("regional"));
  const regionalInitial = [...regionalPinned, ...regionalFallback].slice(0, 6);

  // Group articles by their existing categories (up to 6 categories)
  const categoryMap = new Map();
  for (const item of newsList) {
    if (!item.category?._id && !item.category?.name) continue;
    const key = item.category._id || item.category.name;
    if (!categoryMap.has(key)) {
      categoryMap.set(key, { category: item.category, items: [] });
    }
    categoryMap.get(key).items.push(item);
  }
  const categoryGroups = Array.from(categoryMap.values()).slice(0, 6);

  return (
    <>
      <BreakingTicker items={tickerItems} />
      <LandingNavigation />
      <Landing stories={heroStories} trending={trending} />

      <AdSlot label="Top Editorial Banner" />

      <PopularNewsSection latest={latestFeed} popular={popularList} />

      <RegionalNewsExplorer initialItems={regionalInitial} />

      <CategoryShowcaseSection categoryGroups={categoryGroups} />

      <PostNewsBanner />

      <NewsletterBanner />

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
