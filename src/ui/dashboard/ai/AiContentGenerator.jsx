"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Search,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  ExternalLink,
  Pencil,
  RefreshCw,
  Trash2,
  Save,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
  Globe,
  FileCheck2,
} from "lucide-react";
import Button from "@/components/ui/Button";
import useAuth from "@/utils/helper/useAuth";
import { fetchCategories, fetchTags } from "@/utils/services/dashboard.services";
import {
  CONTENT_TYPE_LIMITS,
  researchWithAi,
  generateWithAi,
  saveAiContent,
} from "@/utils/services/ai.services";
import AiItemEditorModal from "./AiItemEditorModal";

const EXAMPLE_PROMPTS = [
  { label: "Top 5 Jalna News", type: "news", count: 5, text: "Today's top 5 news from Jalna district, Maharashtra." },
  { label: "Beed District News", type: "news", count: 3, text: "Latest news and civic updates from Beed district." },
  { label: "Maharashtra Govt", type: "news", count: 5, text: "Maharashtra government latest announcements and cabinet decisions." },
  { label: "AI in Education", type: "article", count: 2, text: "Write an informative article about the impact of AI on education in India." },
  { label: "Scheme FAQs", type: "faq", count: 5, text: "Create helpful FAQs about Maharashtra Ladki Bahin Yojana and farmer welfare schemes." },
  { label: "Agri Categories", type: "category", count: 6, text: "Suggest relevant categories for agricultural and rural economy news in Marathwada." },
];

const CLASSIFICATION_STYLES = {
  original_reporting: "bg-emerald-50 text-emerald-700 border-emerald-200",
  official_announcement: "bg-blue-50 text-blue-700 border-blue-200",
  developing_news: "bg-amber-50 text-amber-700 border-amber-200",
  analysis: "bg-purple-50 text-purple-700 border-purple-200",
  opinion: "bg-slate-100 text-slate-700 border-slate-200",
};

const DASHBOARD_DESTINATIONS = {
  news: { href: "/dashboard/news", label: "View News Drafts" },
  article: { href: "/dashboard/articles", label: "View Article Drafts" },
  category: { href: "/dashboard/categories", label: "View Categories" },
  tag: { href: "/dashboard/tags", label: "View Tags" },
  faq: { href: "/dashboard/faqs", label: "View FAQs" },
};

export default function AiContentGenerator() {
  const user = useAuth();
  const role = user?.role === "publisher" ? "writer" : user?.role || "writer";

  const [contentType, setContentType] = useState("news");
  const [language, setLanguage] = useState("Marathi");
  const [description, setDescription] = useState("");
  const [count, setCount] = useState(3);

  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);

  const [phase, setPhase] = useState("idle"); // idle | researching | generating | saving
  const [researchData, setResearchData] = useState(null);
  const [showSources, setShowSources] = useState(true);
  const [items, setItems] = useState([]);
  const [genFailed, setGenFailed] = useState([]);
  const [selectedIndices, setSelectedIndices] = useState([]);

  const [editingIdx, setEditingIdx] = useState(null);
  const [regeneratingIdx, setRegeneratingIdx] = useState(null);

  const [errorMsg, setErrorMsg] = useState("");
  const [saveSummary, setSaveSummary] = useState(null);

  const maxLimit = CONTENT_TYPE_LIMITS[contentType] || 10;

  useEffect(() => {
    Promise.all([fetchCategories(), fetchTags()])
      .then(([catRes, tagRes]) => {
        setCategories(catRes?.data?.data || []);
        setTags(tagRes?.data?.data || []);
      })
      .catch(() => {});
  }, []);

  const handleTypeChange = (nextType) => {
    setContentType(nextType);
    const nextMax = CONTENT_TYPE_LIMITS[nextType] || 10;
    if (count > nextMax) setCount(nextMax);
    setItems([]);
    setGenFailed([]);
    setResearchData(null);
    setSelectedIndices([]);
    setSaveSummary(null);
    setErrorMsg("");
  };

  const allowedTypes = [
    { value: "news", label: "News", allowed: true },
    { value: "article", label: "Article", allowed: true },
    { value: "category", label: "Category", allowed: ["admin", "editor"].includes(role) },
    { value: "tag", label: "Tag", allowed: ["admin", "editor"].includes(role) },
    { value: "faq", label: "FAQ", allowed: role === "admin" },
  ];

  const handleResearchAndGenerate = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSaveSummary(null);

    const trimmedDesc = description.trim();
    if (trimmedDesc.length < 5) {
      setErrorMsg("Please enter a topic description (at least 5 characters).");
      return;
    }

    const numCount = Number(count);
    if (!Number.isInteger(numCount) || numCount < 1 || numCount > maxLimit) {
      setErrorMsg(`Quantity for ${contentType} must be between 1 and ${maxLimit}.`);
      return;
    }

    try {
      // Step 4: Research real sources
      setPhase("researching");
      setItems([]);
      setGenFailed([]);
      setSelectedIndices([]);

      let currentResearch = null;
      if (contentType === "news" || contentType === "article" || contentType === "faq") {
        const res = await researchWithAi({
          contentType,
          description: trimmedDesc,
          count: numCount,
          language,
        });
        currentResearch = res?.data || null;
        setResearchData(currentResearch);
        setShowSources(true);
      } else {
        setResearchData(null);
      }

      // Step 5 & 6: Generate + Backend Validate
      setPhase("generating");
      const genRes = await generateWithAi({
        contentType,
        description: trimmedDesc,
        count: numCount,
        language,
        researchContext: currentResearch,
      });

      const generatedItems = genRes?.data?.items || [];
      const failedList = genRes?.data?.failed || [];

      setItems(generatedItems);
      setGenFailed(failedList);
      setSelectedIndices(
        generatedItems
          .map((item, idx) => (item?.validation?.valid !== false && !item?.validation?.isDuplicate ? idx : -1))
          .filter((idx) => idx !== -1)
      );

      if (generatedItems.length === 0) {
        setErrorMsg("No valid items could be generated. Please refine your prompt and try again.");
      }
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          "AI generation failed. Please check your connection and try again."
      );
    } finally {
      setPhase("idle");
    }
  };

  const handleRegenerateItem = async (idx) => {
    if (regeneratingIdx !== null || phase !== "idle") return;
    setRegeneratingIdx(idx);
    setErrorMsg("");
    try {
      const finding = researchData?.findings?.[idx] || null;
      const singlePrompt = finding?.headline
        ? `${description.trim()} — Focus specifically on: ${finding.headline}`
        : description.trim();

      const res = await generateWithAi({
        contentType,
        description: singlePrompt,
        count: 1,
        researchContext: finding
          ? { ...researchData, findings: [finding] }
          : researchData,
      });

      const replacement = res?.data?.items?.[0];
      if (replacement) {
        setItems((prev) => prev.map((it, i) => (i === idx ? { ...replacement, index: idx } : it)));
      }
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || "Failed to regenerate this item.");
    } finally {
      setRegeneratingIdx(null);
    }
  };

  const handleDeleteItem = (idx) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
    setSelectedIndices((prev) =>
      prev
        .filter((i) => i !== idx)
        .map((i) => (i > idx ? i - 1 : i))
    );
  };

  const toggleSelect = (idx) => {
    setSelectedIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleSaveSelected = async () => {
    if (selectedIndices.length === 0 || phase !== "idle") return;
    setPhase("saving");
    setErrorMsg("");
    setSaveSummary(null);

    try {
      const selectedItems = selectedIndices.map((idx) => items[idx]).filter(Boolean);
      const res = await saveAiContent({
        contentType,
        items: selectedItems,
      });
      setSaveSummary(res?.data || null);

      // Refresh categories/tags in case new inactive ones were created
      if (contentType === "news" || contentType === "article" || contentType === "category" || contentType === "tag") {
        Promise.all([fetchCategories(), fetchTags()])
          .then(([catRes, tagRes]) => {
            setCategories(catRes?.data?.data || []);
            setTags(tagRes?.data?.data || []);
          })
          .catch(() => {});
      }
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message || "Failed to save selected items to the database."
      );
    } finally {
      setPhase("idle");
    }
  };

  const isBusy = phase !== "idle";
  const dest = DASHBOARD_DESTINATIONS[contentType] || DASHBOARD_DESTINATIONS.news;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
            <Sparkles className="h-3.5 w-3.5" />
            Google Gemini + Search Grounding
          </div>
          <h1 className="mt-2 font-serif text-2xl font-bold text-ink sm:text-3xl">
            AI Content Generator
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Research real local, state, national, or global news and generate original drafts saved as{" "}
            <span className="font-semibold text-ink">inactive</span> for editorial review.
          </p>
        </div>

        <div className="rounded-xl border border-rule bg-paper-card px-4 py-2.5 text-xs text-ink-secondary">
          <p>
            Author assigned automatically:{" "}
            <strong className="text-ink">{user?.name || user?.email || "Logged-in Staff"}</strong>
          </p>
          <p className="mt-0.5 text-ink-muted">Default status: Inactive Draft</p>
        </div>
      </div>

      {/* Configuration Card */}
      <form
        onSubmit={handleResearchAndGenerate}
        className="rounded-2xl border border-rule bg-paper-card p-5 shadow-sm sm:p-6"
      >
        <div className="grid gap-5 sm:grid-cols-12">
          {/* Content Type */}
          <div className="sm:col-span-3">
            <label
              htmlFor="ai-content-type"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary"
            >
              Content Type
            </label>
            <select
              id="ai-content-type"
              value={contentType}
              disabled={isBusy}
              onChange={(e) => handleTypeChange(e.target.value)}
              className="h-11 w-full rounded-lg border border-rule bg-paper px-3.5 text-sm font-medium text-ink focus:border-brand focus:outline-none disabled:opacity-60"
            >
              {allowedTypes.map((opt) => (
                <option key={opt.value} value={opt.value} disabled={!opt.allowed}>
                  {opt.label} {!opt.allowed ? "(Restricted)" : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Language */}
          <div className="sm:col-span-3">
            <label
              htmlFor="ai-language"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary"
            >
              Output Language
            </label>
            <select
              id="ai-language"
              value={language}
              disabled={isBusy}
              onChange={(e) => setLanguage(e.target.value)}
              className="h-11 w-full rounded-lg border border-rule bg-paper px-3.5 text-sm font-medium text-ink focus:border-brand focus:outline-none disabled:opacity-60"
            >
              <option value="Marathi">Marathi (मराठी)</option>
              <option value="English">English</option>
              <option value="Marathi + English">Marathi + English</option>
            </select>
          </div>

          {/* Quantity */}
          <div className="sm:col-span-2">
            <label
              htmlFor="ai-quantity"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary"
            >
              Qty (Max {maxLimit})
            </label>
            <input
              id="ai-quantity"
              type="number"
              min={1}
              max={maxLimit}
              value={count}
              disabled={isBusy}
              onChange={(e) => setCount(Math.min(maxLimit, Math.max(1, Number(e.target.value) || 1)))}
              className="h-11 w-full rounded-lg border border-rule bg-paper px-3.5 text-sm font-medium text-ink focus:border-brand focus:outline-none disabled:opacity-60"
            />
          </div>

          {/* Submit */}
          <div className="flex items-end sm:col-span-4">
            <Button
              type="submit"
              disabled={isBusy}
              className="h-11 w-full justify-center text-sm font-semibold"
            >
              {phase === "researching" ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Researching Verified Sources...
                </>
              ) : phase === "generating" ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Original Content...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Research & Generate
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Description Textarea */}
        <div className="mt-5">
          <label
            htmlFor="ai-description"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary"
          >
            Topic & Research Instructions
          </label>
          <textarea
            id="ai-description"
            rows={4}
            value={description}
            disabled={isBusy}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what you want AI to research and generate (e.g. Today's top 5 news from Jalna district, Maharashtra government announcements, or impact of AI on education)..."
            className="w-full rounded-xl border border-rule bg-paper p-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none disabled:opacity-60"
          />

          {/* Quick Example Chips */}
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-ink-muted">Examples:</span>
            {EXAMPLE_PROMPTS.filter((ex) =>
              allowedTypes.find((t) => t.value === ex.type)?.allowed
            ).map((ex) => (
              <button
                key={ex.label}
                type="button"
                disabled={isBusy}
                onClick={() => {
                  handleTypeChange(ex.type);
                  setCount(ex.count);
                  setDescription(ex.text);
                }}
                className="rounded-full border border-rule bg-paper px-3 py-1 text-xs font-medium text-ink-secondary transition-colors hover:border-brand hover:text-brand disabled:opacity-50"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        {/* Progress Indicator */}
        {(phase === "researching" || phase === "generating") && (
          <div className="mt-5 rounded-xl border border-brand/20 bg-brand/5 p-4">
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
              <span
                className={`inline-flex items-center gap-1.5 ${
                  phase === "researching" ? "text-brand font-semibold" : "text-emerald-700"
                }`}
              >
                {phase === "researching" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                1. Researching authentic sources
              </span>
              <span className="text-ink-muted">→</span>
              <span
                className={`inline-flex items-center gap-1.5 ${
                  phase === "generating" ? "text-brand font-semibold" : "text-ink-muted"
                }`}
              >
                {phase === "generating" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                2. Writing original content & validating duplicates
              </span>
            </div>
          </div>
        )}
      </form>

      {/* Error Alert */}
      {errorMsg && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <p>{errorMsg}</p>
        </div>
      )}

      {/* Save Summary Alert */}
      {saveSummary && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <div>
                <p className="font-semibold">
                  Saved {saveSummary.saved?.length || 0} {contentType} record(s) as inactive drafts.
                </p>
                {saveSummary.skipped?.length > 0 && (
                  <p className="mt-0.5 text-xs text-emerald-800">
                    Skipped {saveSummary.skipped.length} duplicate(s) already in database.
                  </p>
                )}
                {saveSummary.failed?.length > 0 && (
                  <p className="mt-0.5 text-xs text-red-700">
                    {saveSummary.failed.length} item(s) failed validation:{" "}
                    {saveSummary.failed.map((f) => `${f.name || f.question}: ${f.reason}`).join("; ")}
                  </p>
                )}
              </div>
            </div>
            <Link
              href={dest.href}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              {dest.label}
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Partial Generation Failures */}
      {genFailed.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <p className="font-semibold">
            {genFailed.length} item(s) could not be generated (partial success preserved):
          </p>
          <ul className="mt-1 list-disc pl-5">
            {genFailed.map((f, i) => (
              <li key={i}>
                {f.headline}: {f.error}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Research Sources Panel */}
      {researchData && (
        <div className="rounded-2xl border border-rule bg-paper-card shadow-sm">
          <button
            type="button"
            onClick={() => setShowSources((p) => !p)}
            className="flex w-full items-center justify-between px-5 py-4 text-left"
          >
            <div className="flex items-center gap-2.5">
              <Globe className="h-4 w-4 text-brand" />
              <span className="font-serif text-base font-bold text-ink">
                Research Sources & Verification ({researchData.findings?.length || 0} findings)
              </span>
              {researchData.geographicScope && (
                <span className="rounded-full bg-paper-subtle px-2.5 py-0.5 text-xs font-medium text-ink-secondary">
                  {researchData.geographicScope}
                </span>
              )}
            </div>
            {showSources ? (
              <ChevronUp className="h-4 w-4 text-ink-muted" />
            ) : (
              <ChevronDown className="h-4 w-4 text-ink-muted" />
            )}
          </button>

          {showSources && (
            <div className="space-y-4 border-t border-rule px-5 py-4">
              {researchData.researchSummary && (
                <p className="text-sm text-ink-secondary">{researchData.researchSummary}</p>
              )}

              {Array.isArray(researchData.findings) && researchData.findings.length > 0 && (
                <div className="grid gap-3 md:grid-cols-2">
                  {researchData.findings.map((finding, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-rule bg-paper p-3.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize ${
                            CLASSIFICATION_STYLES[finding.classification] ||
                            "bg-paper-subtle text-ink-secondary border-rule"
                          }`}
                        >
                          {String(finding.classification || "news").replace(/_/g, " ")}
                        </span>
                        {finding.publishedAt && (
                          <span className="text-ink-muted">{finding.publishedAt}</span>
                        )}
                      </div>
                      <h4 className="mt-2 font-semibold text-ink">{finding.headline}</h4>
                      <p className="mt-1 text-ink-secondary">{finding.summary}</p>
                      {finding.needsVerification && (
                        <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-50 p-2 text-amber-800">
                          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>Flagged for admin verification: {finding.verificationNote}</span>
                        </div>
                      )}
                      {Array.isArray(finding.sources) && finding.sources.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {finding.sources.map((s, si) => (
                            <a
                              key={si}
                              href={s.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded border border-rule bg-paper-card px-2 py-0.5 text-[11px] text-brand hover:underline"
                            >
                              <ExternalLink className="h-3 w-3" />
                              {s.publisher || s.title || "Source"}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {Array.isArray(researchData.groundingSources) &&
                researchData.groundingSources.length > 0 && (
                  <div className="pt-1">
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Google Search Grounding Citations
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {researchData.groundingSources.map((gs, gi) => (
                        <a
                          key={gi}
                          href={gs.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-rule bg-paper px-2.5 py-1 text-xs text-brand hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          {gs.title || gs.url}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          )}
        </div>
      )}

      {/* Generated Results */}
      {items.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-xl border border-rule bg-paper-card px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <h2 className="font-serif text-lg font-bold text-ink">
                Generated Results ({items.length})
              </h2>
              <span className="text-xs text-ink-muted">
                {selectedIndices.length} selected to save
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedIndices(items.map((_, i) => i))}
                className="rounded-lg border border-rule px-3 py-1.5 text-xs font-medium text-ink-secondary hover:border-brand hover:text-brand"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() => setSelectedIndices([])}
                className="rounded-lg border border-rule px-3 py-1.5 text-xs font-medium text-ink-secondary hover:border-brand hover:text-brand"
              >
                Deselect All
              </button>
              <Button
                type="button"
                disabled={selectedIndices.length === 0 || isBusy}
                onClick={handleSaveSelected}
                className="text-xs"
              >
                {phase === "saving" ? (
                  <>
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    Saving Drafts...
                  </>
                ) : (
                  <>
                    <Save className="mr-1.5 h-3.5 w-3.5" />
                    Save Selected ({selectedIndices.length}) as Inactive Drafts
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {items.map((item, idx) => {
              const isSelected = selectedIndices.includes(idx);
              const val = item.validation || {};
              const isNewsOrArticle = contentType === "news" || contentType === "article";
              const isRegenerating = regeneratingIdx === idx;

              return (
                <div
                  key={idx}
                  className={`flex flex-col justify-between rounded-2xl border bg-paper-card p-5 shadow-sm transition-colors ${
                    isSelected ? "border-brand ring-1 ring-brand/25" : "border-rule"
                  }`}
                >
                  <div>
                    {/* Card Top Row */}
                    <div className="flex items-start justify-between gap-3">
                      <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(idx)}
                          className="h-4 w-4 rounded border-rule text-brand focus:ring-brand"
                        />
                        <span>Select #{idx + 1}</span>
                      </label>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {isNewsOrArticle && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              (item.plainTextLength || 0) >= 2000
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-red-50 text-red-700"
                            }`}
                          >
                            {(item.plainTextLength || 0).toLocaleString()} chars
                          </span>
                        )}
                        {val.isDuplicate && (
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                            Duplicate Match
                          </span>
                        )}
                        {val.valid === false && (
                          <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                            Needs Review
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Card Content */}
                    {isNewsOrArticle ? (
                      <div className="mt-3 space-y-2">
                        <h3 className="font-serif text-base font-bold leading-snug text-ink">
                          {item.name}
                        </h3>
                        <p className="text-xs text-ink-muted">/{item.slug}</p>
                        <p className="line-clamp-3 text-xs leading-relaxed text-ink-secondary">
                          {item.short_description}
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
                          {(item.suggestedCategory || val.categoryMatch?.name) && (
                            <span className="rounded bg-paper-subtle px-2 py-0.5 font-medium text-ink">
                              Category: {val.categoryMatch?.name || item.suggestedCategory}
                              {val.categoryMatch?.isNew ? " (New)" : ""}
                            </span>
                          )}
                          {item.location && (
                            <span className="rounded bg-paper-subtle px-2 py-0.5 text-ink-secondary">
                              {item.location}
                            </span>
                          )}
                          {Array.isArray(item.sourceUrls) && (
                            <span className="rounded bg-paper-subtle px-2 py-0.5 text-ink-secondary">
                              {item.sourceUrls.length} source(s)
                            </span>
                          )}
                        </div>
                      </div>
                    ) : contentType === "faq" ? (
                      <div className="mt-3 space-y-1.5">
                        <span className="inline-block rounded bg-paper-subtle px-2 py-0.5 text-[11px] font-medium text-ink-secondary">
                          {item.category || "General"}
                        </span>
                        <h3 className="text-sm font-bold text-ink">{item.question}</h3>
                        <p className="line-clamp-3 text-xs text-ink-secondary">{item.answer}</p>
                      </div>
                    ) : (
                      <div className="mt-3 space-y-1.5">
                        <h3 className="text-sm font-bold text-ink">{item.name}</h3>
                        <p className="text-xs text-ink-muted">/{item.slug}</p>
                        {item.description && (
                          <p className="text-xs text-ink-secondary">{item.description}</p>
                        )}
                      </div>
                    )}

                    {/* Validation Errors / Warnings */}
                    {((val.errors && val.errors.length > 0) ||
                      (val.warnings && val.warnings.length > 0)) && (
                      <div className="mt-3 space-y-1 rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 text-[11px] text-amber-900">
                        {val.errors?.map((err, ei) => (
                          <p key={`e-${ei}`} className="font-semibold text-red-700">
                            • {err}
                          </p>
                        ))}
                        {val.warnings?.map((w, wi) => (
                          <p key={`w-${wi}`}>• {w}</p>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Card Actions */}
                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-rule pt-3">
                    <button
                      type="button"
                      onClick={() => setEditingIdx(idx)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rule bg-paper px-3 py-1.5 text-xs font-medium text-ink-secondary hover:border-brand hover:text-brand"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={isRegenerating || isBusy}
                      onClick={() => handleRegenerateItem(idx)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rule bg-paper px-3 py-1.5 text-xs font-medium text-ink-secondary hover:border-brand hover:text-brand disabled:opacity-50"
                    >
                      {isRegenerating ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="h-3.5 w-3.5" />
                      )}
                      Regenerate
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(idx)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rule bg-paper px-3 py-1.5 text-xs font-medium text-red-600 hover:border-red-300 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Editor Modal */}
      <AiItemEditorModal
        open={editingIdx !== null}
        item={editingIdx !== null ? items[editingIdx] : null}
        contentType={contentType}
        categories={categories}
        tags={tags}
        onClose={() => setEditingIdx(null)}
        onSaveEdit={(updated) => {
          setItems((prev) =>
            prev.map((it, i) => (i === editingIdx ? { ...updated, index: editingIdx } : it))
          );
        }}
      />
    </div>
  );
}
