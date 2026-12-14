"use client";

import { useEffect } from "react";
import { trackNewsView } from "@/utils/services/news.services";

export default function ArticleViewTracker({ newsId }) {
  useEffect(() => {
    if (newsId) {
      trackNewsView(newsId);
    }
  }, [newsId]);

  return null;
}
