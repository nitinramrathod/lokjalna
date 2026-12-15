import { getNews } from "@/utils/services/news.services";
import { JALNA_TALUKAS, SITE_URL } from "@/utils/constants/jalna.constant";
import { transliterateSlug } from "@/utils/helper/slugify";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const staticPaths = [
    { path: "", priority: 1.0, changeFrequency: "hourly" },
    { path: "/news/latest", priority: 0.9, changeFrequency: "hourly" },
    { path: "/news/local-news", priority: 0.9, changeFrequency: "hourly" },
    { path: "/news/articles", priority: 0.8, changeFrequency: "daily" },
    { path: "/news/world-news", priority: 0.8, changeFrequency: "daily" },
    ...JALNA_TALUKAS.map((t) => ({
      path: `/news/${t.slug}`,
      priority: 0.9,
      changeFrequency: "hourly",
    })),
    { path: "/submit-story", priority: 0.7, changeFrequency: "monthly" },
    { path: "/report-public-issue", priority: 0.7, changeFrequency: "monthly" },
    { path: "/join-as-reporter", priority: 0.7, changeFrequency: "monthly" },
    { path: "/our-writers", priority: 0.6, changeFrequency: "weekly" },
    { path: "/about-us", priority: 0.5, changeFrequency: "monthly" },
    { path: "/faq", priority: 0.5, changeFrequency: "monthly" },
    { path: "/contact-us", priority: 0.5, changeFrequency: "monthly" },
    { path: "/privacy-policy", priority: 0.3, changeFrequency: "yearly" },
    { path: "/terms-and-conditions", priority: 0.3, changeFrequency: "yearly" },
  ];

  const staticRoutes = staticPaths.map((item) => ({
    url: `${SITE_URL}${item.path}`,
    lastModified: new Date(),
    changeFrequency: item.changeFrequency,
    priority: item.priority,
  }));

  let articleRoutes = [];
  try {
    const res = await getNews({ limit: 100 }, { cache: "no-store" });
    const items = res?.data || [];
    articleRoutes = items
      .filter((item) => item?._id)
      .map((item) => {
        const categorySlug =
          item?.category?.slug ||
          transliterateSlug(item?.category?.name) ||
          "latest";
        const articleSlug =
          item?.slug || transliterateSlug(item?.name) || item._id;
        return {
          url: `${SITE_URL}/news/${encodeURIComponent(categorySlug)}/${encodeURIComponent(articleSlug)}`,
          lastModified: new Date(
            item?.updatedAt || item?.publish_date || item?.createdAt || Date.now()
          ),
          changeFrequency: "daily",
          priority: 0.85,
        };
      });
  } catch (error) {
    console.error("Error generating sitemap:", error);
  }

  return [...staticRoutes, ...articleRoutes];
}
