"use client";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { MapPin, ArrowRight, SlidersHorizontal, Loader2 } from "lucide-react";
import Container from "@/components/ui/Container";
import NewsCard from "@/components/news/NewsCard";
import { JALNA_TALUKAS } from "@/utils/constants/jalna.constant";
import { useLanguage } from "@/context/LanguageContext";
import { getUser } from "@/utils/helper/localStorage";
import { getNewsArea } from "@/utils/services/location.services";
import { getNewsByDistricts } from "@/utils/services/news.services";

export default function TalukaSection({ articles = [] }) {
  const { t } = useLanguage();
  const [selectedSlug, setSelectedSlug] = useState("all");

  // Personalized multi-district state (max 3 districts)
  const [personalDistricts, setPersonalDistricts] = useState([]);
  const [personalStateName, setPersonalStateName] = useState("");
  const [districtGroups, setDistrictGroups] = useState([]);
  const [loadingPersonal, setLoadingPersonal] = useState(false);
  const [isReaderCustom, setIsReaderCustom] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadPersonalizedArea() {
      let chosenDistricts = [];
      let stateName = "";
      let readerSource = false;

      try {
        const raw = getUser();
        if (raw) {
          const parsed = JSON.parse(raw);
          const userDists = parsed?.preferences?.districts || [];
          if (Array.isArray(userDists) && userDists.length > 0) {
            chosenDistricts = userDists.slice(0, 3);
            stateName = parsed?.preferences?.states?.[0]?.name || "";
            readerSource = true;
          }
        }
      } catch {
        // ignore parse errors
      }

      if (chosenDistricts.length === 0) {
        const area = await getNewsArea().catch(() => ({ state: null, districts: [] }));
        if (Array.isArray(area?.districts) && area.districts.length > 0) {
          chosenDistricts = area.districts.slice(0, 3);
          stateName = area?.state?.name || "";
        }
      }

      if (!active || chosenDistricts.length === 0) return;

      const distIds = chosenDistricts
        .map((d) => (typeof d === "string" ? d : d?._id))
        .filter(Boolean);
      if (distIds.length === 0) return;

      setPersonalDistricts(chosenDistricts);
      setPersonalStateName(stateName);
      setIsReaderCustom(readerSource);
      setLoadingPersonal(true);

      try {
        const res = await getNewsByDistricts(distIds, 3);
        if (active && Array.isArray(res?.groups)) {
          setDistrictGroups(res.groups);
        }
      } finally {
        if (active) setLoadingPersonal(false);
      }
    }

    loadPersonalizedArea();
    return () => {
      active = false;
    };
  }, []);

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

  const hasPersonalDistricts = personalDistricts.length > 0;
  const districtTitleList = personalDistricts
    .map((d) => (typeof d === "object" ? d.name : ""))
    .filter(Boolean);

  const dynamicTitle = hasPersonalDistricts
    ? `${districtTitleList.join(", ")} ${t("बातम्या", "News")}`
    : t("जालना जिल्ह्यातील सर्व तालुके", "Jalna District & Taluka News");

  const includesJalna =
    !hasPersonalDistricts ||
    districtTitleList.some((name) => name.toLowerCase().includes("jalna"));

  return (
    <section className="border-y border-rule bg-paper-card py-10 sm:py-12">
      <Container>
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {hasPersonalDistricts
                ? personalStateName
                  ? `${personalStateName} • ${t("तुमचा निवडलेला भाग", "Your News Area")}`
                  : t("तुमचा निवडलेला जिल्हा भाग", "Personalized District Coverage")
                : t("तालुकावार बातम्या", "Taluka-wise Coverage")}
            </div>
            <h2 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
              {dynamicTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={isReaderCustom ? "/profile" : "/profile"}
              className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-brand hover:text-brand"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
              {t("जिल्हे निवडा (कमाल 3)", "Select Districts (Max 3)")}
            </Link>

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
        </div>

        {/* Personalized Multi-District Equal-Count View (Max 3 Districts) */}
        {hasPersonalDistricts && (
          <div className="mb-8 space-y-6">
            {loadingPersonal ? (
              <div className="flex items-center justify-center rounded-xl border border-rule bg-paper py-10 text-sm text-ink-muted">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-brand" />
                {t("तुमच्या जिल्ह्यातील बातम्या लोड होत आहेत...", "Loading your selected district news...")}
              </div>
            ) : (
              districtGroups.map((group) => (
                <div
                  key={group.district?._id || group.district?.name}
                  className="rounded-xl border border-rule bg-paper p-5"
                >
                  <div className="mb-4 flex items-center justify-between border-b border-rule pb-2.5">
                    <h3 className="font-serif text-lg font-bold text-ink">
                      {group.district?.name} {t("बातम्या", "News")}
                    </h3>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-[11px] font-bold text-brand">
                        {group.items.length} {group.items.length === 1 ? "Story" : "Stories"}
                      </span>
                      {group.district?._id && (
                        <Link
                          href={`/news/districts?districtId=${group.district._id}&districtName=${encodeURIComponent(
                            group.district.name || ""
                          )}`}
                          className="text-xs font-semibold text-brand hover:underline"
                        >
                          {t("सर्व पहा →", "View All →")}
                        </Link>
                      )}
                    </div>
                  </div>

                  {group.items.length > 0 ? (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {group.items.map((item) => (
                        <NewsCard key={item._id} data={item} />
                      ))}
                    </div>
                  ) : (
                    <p className="py-4 text-center text-xs text-ink-muted">
                      {t(
                        `${group.district?.name} जिल्ह्यासाठी सध्या प्रकाशित बातम्या उपलब्ध नाहीत.`,
                        `No published stories available for ${group.district?.name} yet.`
                      )}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Taluka Filter Tabs + Direct SEO Links */}
        {includesJalna && (
          <>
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

            {!hasPersonalDistricts && (
              filtered.length > 0 ? (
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
              )
            )}
          </>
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
