"use client";
import React, { useState } from "react";
import { Printer, Type } from "lucide-react";

export default function ArticleBodyReader({ sanitizedHtml = "", sourceInfo = "" }) {
  const [fontScale, setFontScale] = useState(1); // 0: sm, 1: base, 2: lg

  const sizeClass =
    fontScale === 0
      ? "text-[15px] leading-relaxed"
      : fontScale === 2
      ? "text-[19px] leading-loose"
      : "text-[17px] leading-relaxed";

  return (
    <div className="mx-auto max-w-[68ch]">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rule bg-paper-card px-3.5 py-2 print:hidden">
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <Type className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
          <span>Font Size:</span>
          <button
            type="button"
            onClick={() => setFontScale((s) => Math.max(0, s - 1))}
            disabled={fontScale === 0}
            className="rounded border border-rule px-2 py-0.5 font-bold text-ink hover:border-brand disabled:opacity-40"
          >
            A-
          </button>
          <button
            type="button"
            onClick={() => setFontScale((s) => Math.min(2, s + 1))}
            disabled={fontScale === 2}
            className="rounded border border-rule px-2 py-0.5 font-bold text-ink hover:border-brand disabled:opacity-40"
          >
            A+
          </button>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded border border-rule px-2.5 py-1 text-xs font-semibold text-ink-secondary transition-colors hover:border-brand hover:text-brand"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          Print Article
        </button>
      </div>

      <div
        className={`editorial-prose ${sizeClass}`}
        dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
      />

      {sourceInfo && (
        <div className="mt-6 rounded-xl border border-rule bg-paper-card p-4 text-xs text-ink-secondary">
          <span className="font-bold uppercase tracking-wider text-ink">
            Source &amp; Attribution:{" "}
          </span>
          {sourceInfo}
        </div>
      )}
    </div>
  );
}
