import React from "react";
import Landing from "@/ui/home/Landing";
import LandingNavigation from "@/ui/home/LandingNavigation";
import BreakingTicker from "@/ui/home/BreakingTicker";
import PopularNewsSection from "@/ui/home/PopularNewsSection";
import MostLikedNewsSection from "@/ui/home/MostLikedNewsSection";
import RegionalNewsExplorer from "@/ui/home/RegionalNewsExplorer";
import CategoryShowcaseSection from "@/ui/home/CategoryShowcaseSection";
import PostNewsBanner from "@/ui/home/PostNewsBanner";
import TalukaSection from "@/ui/home/TalukaSection";
import CitizenJournalismSection from "@/ui/home/CitizenJournalismSection";
import AdSlot from "@/ui/home/AdSlot";
import NewsletterBanner from "@/ui/home/NewsletterBanner";
import Container from "@/components/ui/Container";
import SEOJsonLd from "@/utils/helper/SEOJsonLd";
import { SITE_URL } from "@/utils/constants/jalna.constant";
import { getNews } from "@/utils/services/news.services";

export const revalidate = 60;

export const metadata = {
  title: "Jalna News Today | जालना जिल्ह्यातील ताज्या बातम्या – Jalna Lokjyot",
  description:
    "जालना जिल्ह्यातील ताज्या बातम्या, राजकारण, शेती, शिक्षण, गुन्हेगारी, सामाजिक प्रश्न आणि गावोगावीच्या घडामोडी वाचा. तुमची बातमी पाठवा आणि स्थानिक पत्रकार म्हणून सहभागी व्हा.",
  alternates: {
    canonical: SITE_URL,
    languages: {
      "mr-IN": SITE_URL,
      "en-IN": SITE_URL,
    },
  },
};

export default async function Home() {
  let newsList = [];
  let popularList = [];
  let mostLikedList = [];

  try {
    const [latestRes, popularRes, likedRes] = await Promise.all([
      getNews({ limit: 30 }, { next: { revalidate: 60 } }),
      getNews({ sort: "popular", limit: 6 }, { next: { revalidate: 60 } }).catch(() => ({
        data: [],
      })),
      getNews(
        { sort: "most_liked", minLikes: 1, limit: 7 },
        { next: { revalidate: 60 } }
      ).catch(() => ({
        data: [],
      })),
    ]);
    newsList = latestRes?.data || [];
    popularList = popularRes?.data?.length ? popularRes.data : newsList.slice(0, 5);
    mostLikedList = likedRes?.data || [];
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

      <section className="border-b border-rule bg-paper-card py-4 sm:py-5">
        <Container>
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="font-serif text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
              जालना जिल्ह्यातील ताज्या बातम्या आणि स्थानिक घडामोडी
            </h1>
            <span className="text-xs font-semibold uppercase tracking-wider text-brand">
              Jalna District • Talukas • Maharashtra
            </span>
          </div>
        </Container>
      </section>

      <LandingNavigation />
      <Landing stories={heroStories} trending={trending} />

      <AdSlot label="Top Editorial Banner" />

      <PopularNewsSection latest={latestFeed} popular={popularList} />

      <MostLikedNewsSection items={mostLikedList} />

      <TalukaSection articles={newsList} />

      <CategoryShowcaseSection categoryGroups={categoryGroups} />

      <CitizenJournalismSection />

      <RegionalNewsExplorer initialItems={regionalInitial} />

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
          url: SITE_URL,
          description:
            "जालना जिल्ह्यातील ताज्या बातम्या, राजकारण, शेती, शिक्षण, गुन्हेगारी आणि गावोगावीच्या घडामोडी.",
          potentialAction: {
            "@type": "SearchAction",
            target: `${SITE_URL}/search?query={search_term_string}`,
            "query-input": "required name=search_term_string",
          },
          publisher: {
            "@type": "Organization",
            name: "Jalna Lokjyot",
            url: SITE_URL,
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
