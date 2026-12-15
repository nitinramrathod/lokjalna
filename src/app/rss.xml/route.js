import { getNews } from "@/utils/services/news.services";
import { SITE_URL } from "@/utils/constants/jalna.constant";
import { transliterateSlug } from "@/utils/helper/slugify";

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
  let items = [];
  try {
    const res = await getNews({ limit: 30 }, { cache: "no-store" });
    items = res?.data || [];
  } catch {
    items = [];
  }

  const rssItems = items
    .map((item) => {
      const catSlug =
        item?.category?.slug || transliterateSlug(item?.category?.name) || "latest";
      const slug = item?.slug || transliterateSlug(item?.name) || item?._id;
      const link = `${SITE_URL}/news/${encodeURIComponent(catSlug)}/${encodeURIComponent(slug)}`;
      const pubDate = new Date(
        item?.publish_date || item?.createdAt || Date.now()
      ).toUTCString();
      return `    <item>
      <title>${escapeXml(item?.name || "")}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(item?.short_description || "")}</description>
      <category>${escapeXml(item?.category?.name || "Jalna News")}</category>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>जालना लोकज्योत (Jalna Lokjyot) – Latest News</title>
    <link>${SITE_URL}</link>
    <description>जालना जिल्ह्यातील ताज्या बातम्या, राजकारण, शेती, शिक्षण आणि स्थानिक घडामोडी.</description>
    <language>mr-IN</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${rssItems}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
