import { getNews } from "@/utils/services/news.services";
import { transliterateSlug } from "@/utils/helper/slugify";
import { SITE_URL } from "@/utils/constants/jalna.constant";

export const dynamic = "force-dynamic";

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  let recentArticles = [];
  try {
    const res = await getNews({}, { cache: "no-store" });
    const items = res?.data || [];
    const cutoff = Date.now() - 48 * 60 * 60 * 1000;
    recentArticles = items.filter((item) => {
      const pubTime = new Date(item?.publish_date || item?.createdAt).getTime();
      return !isNaN(pubTime) && pubTime >= cutoff;
    });
  } catch (error) {
    console.error("Error generating news sitemap:", error);
  }

  const urlsXml = recentArticles
    .map((item) => {
      const categorySlug =
        item?.category?.slug ||
        transliterateSlug(item?.category?.name) ||
        "top-stories";
      const articleSlug = item?.slug || transliterateSlug(item?.name) || item?._id;
      const loc = `${SITE_URL}/news/${encodeURIComponent(categorySlug)}/${encodeURIComponent(articleSlug)}`;
      const pubDate = new Date(
        item?.publish_date || item?.createdAt || Date.now()
      ).toISOString();
      const title = escapeXml(item?.name || "");

      return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <news:news>
      <news:publication>
        <news:name>जालना लोकज्योत (Jalna Lokjyot)</news:name>
        <news:language>mr</news:language>
      </news:publication>
      <news:publication_date>${pubDate}</news:publication_date>
      <news:title>${title}</news:title>
    </news:news>
  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urlsXml}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
