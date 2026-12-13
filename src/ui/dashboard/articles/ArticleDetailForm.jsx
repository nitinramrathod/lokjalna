"use client";
import React from "react";
import NewsDetailForm from "../news/NewsDetailForm";

export default function ArticleDetailForm({ defaultData = null }) {
  const initialData = defaultData
    ? defaultData
    : { type: "article" };

  return <NewsDetailForm defaultData={initialData} />;
}
