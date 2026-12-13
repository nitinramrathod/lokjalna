import React from "react";
import Link from "next/link";
import { Flame, PenSquare } from "lucide-react";
import NewsCard from "@/components/news/NewsCard";

export default function TrendingSection({ data = [] }) {
  return (
    <aside aria-label="Trending news" className="flex h-full flex-col gap-6">
      <div className="rounded-xl border border-rule bg-paper-card p-5 shadow-editorial">
        <div className="mb-4 flex items-center justify-between border-b-2 border-ink pb-2.5">
          <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-ink">
            <Flame className="h-4 w-4 text-brand" aria-hidden="true" />
            Trending &amp; Most Read
          </h2>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Top {data?.length || 0}
          </span>
        </div>

        <div className="flex flex-col divide-y divide-rule/70">
          {data?.map((item, index) => (
            <div key={item?._id || index} className="py-2.5 first:pt-0 last:pb-0">
              <NewsCard data={item} variant="horizontal" rank={index + 1} />
            </div>
          ))}
        </div>
      </div>

      {/* Editorial Tip Callout */}
      <div className="rounded-xl border border-brand/15 bg-brand-light/60 p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand text-white">
            <PenSquare className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-serif text-base font-bold text-ink">
              तुमच्याकडे बातमी आहे का?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              जालना व परिसरातील महत्त्वाच्या घडामोडी, समस्या किंवा लेख आमच्या संपादकीय
              विभागाकडे पाठवा.
            </p>
            <Link
              href="/contact-us"
              className="mt-3 inline-flex items-center text-xs font-bold text-brand hover:underline"
            >
              Submit a story →
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
}
