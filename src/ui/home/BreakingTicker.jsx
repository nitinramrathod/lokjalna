"use client";
import React from "react";
import Link from "next/link";
import { Radio } from "lucide-react";
import Container from "@/components/ui/Container";
import { getArticleUrl } from "@/components/news/NewsCard";

export default function BreakingTicker({ items = [] }) {
  if (!items || items.length === 0) return null;

  const tickerItems = [...items, ...items];

  return (
    <div className="border-b border-rule bg-slate-900 text-white">
      <Container className="flex h-10 items-center gap-3 overflow-hidden">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded bg-brand px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
          <Radio className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
          Breaking
        </span>
        <div className="relative flex-1 overflow-hidden">
          <div className="animate-ticker flex items-center gap-8 whitespace-nowrap text-xs font-medium text-slate-200 sm:text-sm">
            {tickerItems.map((item, idx) => (
              <Link
                key={`${item?._id || idx}-${idx}`}
                href={getArticleUrl(item)}
                className="inline-flex items-center gap-3 transition-colors hover:text-amber-300"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-brand-saffron" aria-hidden="true" />
                <span>{item?.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}
