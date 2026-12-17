import React from "react";
import { cookies } from "next/headers";
import NewsDetailForm from "@/ui/dashboard/news/NewsDetailForm";
import { getSingleNews } from "@/utils/services/news.services";

export default async function ArticleDetail({ params }) {
  const { slug } = await params;
  let data = null;

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("lokjyot_token")?.value || null;
    const res = await getSingleNews(slug, token);
    const raw = res?.data;
    if (raw) {
      const parsedDate = raw.publish_date ? new Date(raw.publish_date) : null;
      const formattedDate =
        parsedDate && !isNaN(parsedDate.getTime())
          ? parsedDate.toISOString().split("T")[0]
          : "";
      data = { ...raw, publish_date: formattedDate };
    }
  } catch (error) {
    console.error("Error loading article detail:", error);
  }

  return <NewsDetailForm defaultData={data} editId={slug} />;
}
