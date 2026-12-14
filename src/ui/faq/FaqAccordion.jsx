"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, HelpCircle, Search, Sparkles } from "lucide-react";

export default function FaqAccordion({ faqs = [] }) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [openIds, setOpenIds] = useState(() =>
    faqs[0]?._id ? new Set([faqs[0]._id]) : new Set()
  );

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

  const toggleItem = (id) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => {
    setOpenIds(new Set(filtered.map((f) => f._id)));
  };

  const collapseAll = () => {
    setOpenIds(new Set());
  };

  return (
    <div className="space-y-8">
      {/* Search & Category Filter Bar */}
      <div className="rounded-2xl border border-rule bg-paper-card p-4 sm:p-5 shadow-editorial space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions, topics, or keywords..."
              aria-label="Search FAQs"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-rule bg-paper text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand transition-all"
            />
          </div>

          {filtered.length > 0 && (
            <div className="flex items-center gap-2 self-end sm:self-auto text-xs">
              <button
                type="button"
                onClick={expandAll}
                className="px-3 py-2 rounded-lg border border-rule bg-paper hover:border-brand font-medium text-ink-secondary transition-colors"
              >
                Expand all
              </button>
              <button
                type="button"
                onClick={collapseAll}
                className="px-3 py-2 rounded-lg border border-rule bg-paper hover:border-brand font-medium text-ink-secondary transition-colors"
              >
                Collapse all
              </button>
            </div>
          )}
        </div>

        {/* Animated Category Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  active
                    ? "text-white"
                    : "bg-paper border border-rule text-ink-secondary hover:border-brand"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="faq-category-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-brand shadow-sm"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* FAQ List */}
      {Object.keys(grouped).length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16 border border-dashed border-rule rounded-2xl bg-paper-card"
        >
          <HelpCircle className="w-10 h-10 mx-auto text-ink-muted mb-3" />
          <p className="text-base font-semibold text-ink">No matching questions found</p>
          <p className="text-sm text-ink-muted mt-1">
            Try clearing your search filter or contact our editorial team.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-10">
          {Object.entries(grouped).map(([category, items], groupIdx) => (
            <motion.section
              key={category}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: groupIdx * 0.05 }}
              aria-label={category}
              className="space-y-3"
            >
              <div className="flex items-center justify-between border-b border-rule pb-2.5">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-brand" aria-hidden="true" />
                  {category}
                </h2>
                <span className="text-xs font-medium text-ink-muted">
                  {items.length} {items.length === 1 ? "question" : "questions"}
                </span>
              </div>

              <div className="space-y-3">
                {items.map((item) => {
                  const isOpen = openIds.has(item._id);
                  const panelId = `faq-answer-${item._id}`;
                  return (
                    <div
                      key={item._id}
                      className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                        isOpen
                          ? "border-brand/40 bg-paper-card shadow-[0_12px_30px_rgba(15,23,42,0.06)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.4)]"
                          : "border-rule bg-paper-card hover:border-ink/25 shadow-editorial"
                      }`}
                    >
                      <h3 className="m-0">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => toggleItem(item._id)}
                          className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-sm sm:text-base text-ink hover:bg-paper-subtle/50 transition-colors"
                        >
                          <span className="leading-snug">{item.question}</span>
                          <motion.span
                            animate={{ rotate: isOpen ? 180 : 0 }}
                            transition={{ duration: 0.22, ease: "easeOut" }}
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                              isOpen
                                ? "border-brand bg-brand text-white"
                                : "border-rule bg-paper text-ink-muted"
                            }`}
                          >
                            <ChevronDown className="w-4 h-4" />
                          </motion.span>
                        </button>
                      </h3>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            id={panelId}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="px-5 pb-5 pt-2 text-sm sm:text-[15px] leading-relaxed text-ink-secondary border-t border-rule/60">
                              {item.answer}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </motion.section>
          ))}
        </div>
      )}
    </div>
  );
}
