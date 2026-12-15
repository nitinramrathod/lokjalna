"use client";
import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import {
  adminGetCorrections,
  adminUpdateCorrection,
} from "@/utils/services/citizen.services";
import { formatDateToReadable } from "@/utils/helper/dateFormater";

export default function CorrectionsModerationPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("pending");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminGetCorrections({ status: status || undefined });
      setItems(res?.data?.data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUpdate = async (id, nextStatus) => {
    await adminUpdateCorrection(id, { status: nextStatus });
    await loadData();
  };

  return (
    <div className="min-h-[80vh] space-y-6 p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Reader Corrections &amp; Complaints
          </h1>
          <p className="text-xs text-ink-muted">
            Review factual error reports and complaints submitted from article pages.
          </p>
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-rule bg-paper-card px-3 py-2 text-xs font-semibold text-ink"
        >
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="reviewed">Reviewed</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-sm text-ink-muted">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand" />
          Loading corrections...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-rule bg-paper-card p-12 text-center text-sm text-ink-muted">
          No correction reports found.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item._id}
              className="rounded-xl border border-rule bg-paper-card p-5 shadow-editorial"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-brand/10 px-2.5 py-0.5 font-bold uppercase text-brand">
                      {item.issueType?.replace("_", " ")}
                    </span>
                    <span className="text-ink-muted">
                      {formatDateToReadable(item.createdAt)}
                    </span>
                    <span className="rounded-full border border-rule px-2 py-0.5 text-[11px] font-semibold uppercase">
                      {item.status}
                    </span>
                  </div>
                  {item.news && (
                    <Link
                      href={`/news/latest/${item.news.slug || item.news._id}`}
                      target="_blank"
                      className="block font-serif text-base font-bold text-ink hover:text-brand"
                    >
                      Article: {item.news.name}
                    </Link>
                  )}
                  <p className="text-sm text-ink-secondary">{item.description}</p>
                  <p className="text-xs text-ink-muted">
                    Reported by: {item.reporterName || "Reader"}{" "}
                    {item.email ? `(${item.email})` : ""}
                  </p>
                </div>

                {item.status === "pending" && (
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => handleUpdate(item._id, "resolved")}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdate(item._id, "dismissed")}
                      className="inline-flex items-center gap-1 rounded-lg border border-rule px-3 py-1.5 text-xs font-bold text-ink-secondary hover:bg-paper-subtle"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Dismiss
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
