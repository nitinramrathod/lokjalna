"use client";

import React from "react";
import Link from "next/link";
import { Flame, Clock, MapPin, Layers } from "lucide-react";

export default function NewsListFilters({
  listSlug,
  districts = [],
  categories = [],
  selectedDistrictId = "",
  selectedCategoryId = "",
  authorId = "",
  authorName = "",
  sort = "latest",
}) {
  const showDistricts = listSlug === "districts" || districts.length > 0;
  const showCategories = listSlug === "category" || categories.length > 0;
  const baseQuery = {
    ...(authorId ? { author_id: authorId } : {}),
    ...(authorName ? { name: authorName } : {}),
    ...(selectedDistrictId ? { districtId: selectedDistrictId } : {}),
    ...(selectedCategoryId ? { categoryId: selectedCategoryId } : {}),
  };

  return (
    <div className="space-y-4">
      {/* Sort Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-xl border border-rule bg-paper-card p-1">
          <Link
            href={`/news/${encodeURIComponent(listSlug)}?${new URLSearchParams({
              ...baseQuery,
              sort: "latest",
            }).toString()}`}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              sort !== "popular"
                ? "bg-brand text-white"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            <Clock className="h-3.5 w-3.5" /> Latest
          </Link>
          <Link
            href={`/news/${encodeURIComponent(listSlug)}?${new URLSearchParams({
              ...baseQuery,
              sort: "popular",
            }).toString()}`}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              sort === "popular"
                ? "bg-brand text-white"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            <Flame className="h-3.5 w-3.5" /> Most Read
          </Link>
        </div>
      </div>

      {/* District Pills */}
      {listSlug === "districts" && showDistricts && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-ink-muted mr-1">
            <MapPin className="h-3.5 w-3.5 text-brand" /> Districts:
          </span>
          <Link
            href="/news/districts"
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              !selectedDistrictId
                ? "bg-brand text-white border-brand"
                : "bg-paper-card border-rule hover:border-brand"
            }`}
          >
            All Districts
          </Link>
          {districts.map((dist) => (
            <Link
              key={dist._id}
              href={`/news/districts?districtId=${dist._id}&districtName=${encodeURIComponent(
                dist.name
              )}`}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                selectedDistrictId === dist._id
                  ? "bg-brand text-white border-brand"
                  : "bg-paper-card border-rule hover:border-brand"
              }`}
            >
              {dist.name}
            </Link>
          ))}
        </div>
      )}

      {/* Category Pills */}
      {listSlug === "category" && showCategories && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-ink-muted mr-1">
            <Layers className="h-3.5 w-3.5 text-brand" /> Categories:
          </span>
          <Link
            href="/news/category"
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              !selectedCategoryId
                ? "bg-brand text-white border-brand"
                : "bg-paper-card border-rule hover:border-brand"
            }`}
          >
            All Categories
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat._id}
              href={`/news/category?categoryId=${cat._id}&categoryName=${encodeURIComponent(
                cat.name
              )}`}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                selectedCategoryId === cat._id
                  ? "bg-brand text-white border-brand"
                  : "bg-paper-card border-rule hover:border-brand"
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
