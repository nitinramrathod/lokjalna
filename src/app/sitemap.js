import { getNews } from "@/utils/services/news.services";

export const dynamic = "force-dynamic";

const SITE_URL = "https://jalnalokjyot.vercel.app";

export default async function sitemap() {
  const staticRoutes = [
    "",
    "/news/local-news",
    "/news/world-news",
    "/about-us",
    "/our-writers",
    "/contact-us",
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date().toISOString(),
    changeFrequency: route === "" ? "hourly" : "daily",
    priority: route === "" ? 1.0 : 0.8,
  }));

  let articleRoutes = [];
  try {
    const res = await getNews({}, { cache: "no-store" });
    const items = res?.data || [];
    articleRoutes = items.map((item) => {
      const categorySlug =
        item?.category?.slug ||
        item?.category?.name?.toLowerCase().replace(/\s+/g, "-") ||
        "top-stories";
      return {
        url: `${SITE_URL}/news/${encodeURIComponent(categorySlug)}/${item?._id}`,
        lastModified:
          item?.updatedAt || item?.publish_date || new Date().toISOString(),
        changeFrequency: "weekly",
        priority: 0.7,
      };
    });
  } catch (error) {
    console.error("Failed to generate dynamic sitemap entries:", error);
  }

  return [...staticRoutes, ...articleRoutes];
}
