"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, HelpCircle, Search } from "lucide-react";

export default function FaqAccordion({ faqs = [] }) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [openId, setOpenId] = useState(faqs[0]?._id || null);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(faqs.map((f) => f.category || "General")));
    return ["All", ...cats];
  }, [faqs]);

  const filtered = useMemo(() => {
    return faqs.filter((item) => {
      const matchesCat =
        selectedCategory === "All" || (item.category || "General") === selectedCategory;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [faqs, selectedCategory, search]);

  const grouped = useMemo(() => {
    return filtered.reduce((acc, item) => {
      const cat = item.category || "General";
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(item);
      return acc;
    }, {});
  }, [filtered]);

  return (
    <div className="space-y-8">
      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-ink-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions..."
            aria-label="Search FAQs"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-card)] text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                selectedCategory === cat
                  ? "bg-brand text-white border-brand"
                  : "bg-[var(--color-paper-card)] border-[var(--color-rule)] hover:border-brand"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {Object.keys(grouped).length === 0 ? (
        <div className="text-center py-16 border border-dashed border-[var(--color-rule)] rounded-2xl">
          <HelpCircle className="w-10 h-10 mx-auto text-[var(--color-ink-muted)] mb-3" />
          <p className="text-base font-medium">No matching questions found</p>
          <p className="text-sm text-[var(--color-ink-muted)] mt-1">
            Try clearing your search filter or contact our editorial team.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([category, items]) => (
            <section key={category} aria-label={category}>
              <h2 className="font-serif text-xl font-bold mb-4 pb-2 border-b border-[var(--color-rule)]">
                {category}
              </h2>
              <div className="space-y-3">
                {items.map((item) => {
                  const isOpen = openId === item._id;
                  return (
                    <div
                      key={item._id}
                      className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-card)] overflow-hidden"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenId(isOpen ? null : item._id)}
                        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-sm sm:text-base hover:bg-[var(--color-paper-subtle)] transition-colors"
                      >
                        <span>{item.question}</span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 text-[var(--color-ink-muted)] transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-brand" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 pt-1 text-sm leading-relaxed text-[var(--color-ink-muted)] border-t border-[var(--color-rule)]/60">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
