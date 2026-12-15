"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";
import Container from "@/components/ui/Container";
import NewsCard from "@/components/news/NewsCard";
import { JALNA_TALUKAS } from "@/utils/constants/jalna.constant";
import { useLanguage } from "@/context/LanguageContext";

export default function TalukaSection({ articles = [] }) {
  const { t } = useLanguage();
  const [selectedSlug, setSelectedSlug] = useState("all");

  const activeTaluka = useMemo(
    () => JALNA_TALUKAS.find((item) => item.slug === selectedSlug) || null,
    [selectedSlug]
  );

  const filtered = useMemo(() => {
    if (selectedSlug === "all") return articles.slice(0, 6);
    const talukaObj = JALNA_TALUKAS.find((item) => item.slug === selectedSlug);
    if (!talukaObj) return articles.slice(0, 6);
    const matches = articles.filter((a) => {
      const hay = `${a.taluka || ""} ${a.location || ""} ${a.subDistrict?.name || ""} ${a.name || ""}`.toLowerCase();
      return (
        hay.includes(talukaObj.slug) ||
        hay.includes(talukaObj.nameEn.toLowerCase()) ||
        hay.includes(talukaObj.nameMr)
      );
    });
    return matches.slice(0, 6);
  }, [articles, selectedSlug]);

  return (
    <section className="border-y border-rule bg-paper-card py-10 sm:py-12">
      <Container>
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {t("तालुकावार बातम्या", "Taluka-wise Coverage")}
            </div>
            <h2 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
              {t(
                "जालना जिल्ह्यातील सर्व तालुके",
                "Jalna District & Taluka News"
              )}
            </h2>
          </div>

          <Link
            href={activeTaluka ? `/news/${activeTaluka.slug}` : "/news/jalna"}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand hover:underline"
          >
            {activeTaluka
              ? t(
                  `${activeTaluka.nameMr} सर्व बातम्या पहा`,
                  `View all ${activeTaluka.nameEn} news`
                )
              : t("जालना सर्व बातम्या", "All Jalna News")}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Taluka Filter Tabs + Direct SEO Links */}
        <div className="mb-7 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedSlug("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              selectedSlug === "all"
                ? "bg-brand text-white"
                : "border border-rule bg-paper text-ink-secondary hover:border-brand hover:text-brand"
            }`}
          >
            {t("सर्व तालुके", "All Talukas")}
          </button>
          {JALNA_TALUKAS.map((taluka) => (
            <button
              key={taluka.slug}
              type="button"
              onClick={() => setSelectedSlug(taluka.slug)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedSlug === taluka.slug
                  ? "bg-brand text-white"
                  : "border border-rule bg-paper text-ink-secondary hover:border-brand hover:text-brand"
              }`}
            >
              {t(taluka.nameMr, taluka.nameEn)}
            </button>
          ))}
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <NewsCard key={item._id} data={item} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-rule bg-paper p-8 text-center">
            <p className="text-sm font-medium text-ink-secondary">
              {t(
                `${activeTaluka?.nameMr || "या तालुक्यातील"} बातम्या लवकरच येत आहेत. तुम्ही तुमच्या गावातील बातमी पाठवू शकता.`,
                `Stories for ${activeTaluka?.nameEn || "this taluka"} are being updated. Submit a local story from your village.`
              )}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              {activeTaluka && (
                <Link
                  href={`/news/${activeTaluka.slug}`}
                  className="rounded-md border border-rule bg-paper-card px-4 py-2 text-xs font-semibold text-ink hover:border-brand hover:text-brand"
                >
                  {t(`${activeTaluka.nameMr} पान पहा`, `Open ${activeTaluka.nameEn} Page`)}
                </Link>
              )}
              <Link
                href="/submit-story"
                className="rounded-md bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover"
              >
                {t("तुमची बातमी पाठवा", "Submit Your Story")}
              </Link>
            </div>
          </div>
        )}

        {/* Crawl-friendly direct taluka links */}
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule pt-4 text-xs text-ink-muted">
          <span className="font-semibold text-ink-secondary">
            {t("तालुका विभाग:", "Taluka Desks:")}
          </span>
          {JALNA_TALUKAS.map((taluka) => (
            <Link
              key={taluka.slug}
              href={`/news/${taluka.slug}`}
              className="hover:text-brand hover:underline"
            >
              {t(`${taluka.nameMr} बातम्या`, `${taluka.nameEn} News`)}
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
