"use client";
import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, CheckCircle2, XCircle, Eye, Clock, X } from "lucide-react";
import {
  adminGetCorrections,
  adminUpdateCorrection,
} from "@/utils/services/citizen.services";
import { formatDateToReadable } from "@/utils/helper/dateFormater";

const ISSUE_CHIP = {
  factual_error: "bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/30",
  typo: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30",
  attribution: "bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30",
  privacy: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30",
  other: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 border border-zinc-500/30",
};

const STATUS_CHIP = {
  pending: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30",
  reviewed: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30",
  resolved: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30",
  dismissed: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 border border-zinc-500/30",
};

export default function CorrectionsModerationPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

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
    setUpdatingId(id);
    try {
      await adminUpdateCorrection(id, { status: nextStatus });
      await loadData();
      if (selectedItem?._id === id) {
        setSelectedItem((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
    } finally {
      setUpdatingId(null);
    }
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
          <option value="">All Statuses</option>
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
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        ISSUE_CHIP[item.issueType] || ISSUE_CHIP.other
                      }`}
                    >
                      {item.issueType?.replace(/_/g, " ")}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        STATUS_CHIP[item.status] || STATUS_CHIP.pending
                      }`}
                    >
                      {item.status}
                    </span>
                    <span className="text-ink-muted">
                      {formatDateToReadable(item.createdAt)}
                    </span>
                  </div>
                  {item.news && (
                    <Link
                      href={`/news/latest/${item.news.slug || item.news._id}`}
                      target="_blank"
                      className="block font-serif text-base font-bold text-ink hover:text-brand line-clamp-1"
                    >
                      Article: {item.news.name}
                    </Link>
                  )}
                  <p className="line-clamp-2 text-sm text-ink-secondary">
                    {item.description}
                  </p>
                  <p className="text-xs text-ink-muted">
                    Reported by: {item.reporterName || "Reader"}{" "}
                    {item.email ? `(${item.email})` : ""}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rule bg-paper px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand hover:text-brand"
                  >
                    <Eye className="h-3.5 w-3.5" /> View Detail
                  </button>
                  {item.status === "pending" && (
                    <button
                      type="button"
                      disabled={updatingId === item._id}
                      onClick={() => handleUpdate(item._id, "reviewed")}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      <Clock className="h-3.5 w-3.5" /> Mark Reviewed
                    </button>
                  )}
                  {(item.status === "pending" || item.status === "reviewed") && (
                    <>
                      <button
                        type="button"
                        disabled={updatingId === item._id}
                        onClick={() => handleUpdate(item._id, "resolved")}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
                      </button>
                      <button
                        type="button"
                        disabled={updatingId === item._id}
                        onClick={() => handleUpdate(item._id, "dismissed")}
                        className="inline-flex items-center gap-1 rounded-lg border border-rule px-3 py-1.5 text-xs font-bold text-ink-secondary hover:bg-paper-subtle disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Dismiss
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-rule bg-paper-card p-6 shadow-editorial-lg">
            <div className="flex items-start justify-between gap-4 border-b border-rule pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                      ISSUE_CHIP[selectedItem.issueType] || ISSUE_CHIP.other
                    }`}
                  >
                    {selectedItem.issueType?.replace(/_/g, " ")}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                      STATUS_CHIP[selectedItem.status] || STATUS_CHIP.pending
                    }`}
                  >
                    {selectedItem.status}
                  </span>
                </div>
                <h2 className="mt-2 font-serif text-xl font-bold text-ink">
                  Correction Report Details
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close detail modal"
                className="rounded-lg p-1.5 text-ink-muted hover:bg-paper-subtle hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm">
              {selectedItem.news && (
                <div className="rounded-xl border border-rule bg-paper p-3.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Referenced Article
                  </p>
                  <Link
                    href={`/news/latest/${selectedItem.news.slug || selectedItem.news._id}`}
                    target="_blank"
                    className="mt-1 block font-serif text-base font-bold text-brand hover:underline"
                  >
                    {selectedItem.news.name} &rarr;
                  </Link>
                </div>
              )}

              <div className="grid grid-cols-1 gap-2 rounded-xl border border-rule bg-paper p-3.5 text-xs sm:grid-cols-2">
                <div>
                  <strong>Reported By:</strong>{" "}
                  {selectedItem.reporterName || "Reader"}
                </div>
                <div>
                  <strong>Email:</strong> {selectedItem.email || "Not provided"}
                </div>
                <div>
                  <strong>Submitted On:</strong>{" "}
                  {formatDateToReadable(selectedItem.createdAt)}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Description
                </h3>
                <p className="mt-1.5 whitespace-pre-line rounded-xl border border-rule bg-paper p-4 text-sm leading-relaxed text-ink">
                  {selectedItem.description}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-rule pt-4">
              {selectedItem.status === "pending" && (
                <button
                  type="button"
                  disabled={updatingId === selectedItem._id}
                  onClick={() => handleUpdate(selectedItem._id, "reviewed")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  <Clock className="h-3.5 w-3.5" /> Mark Reviewed
                </button>
              )}
              {(selectedItem.status === "pending" ||
                selectedItem.status === "reviewed") && (
                <>
                  <button
                    type="button"
                    disabled={updatingId === selectedItem._id}
                    onClick={() => handleUpdate(selectedItem._id, "resolved")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
                  </button>
                  <button
                    type="button"
                    disabled={updatingId === selectedItem._id}
                    onClick={() => handleUpdate(selectedItem._id, "dismissed")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rule px-3.5 py-2 text-xs font-bold text-ink-secondary hover:bg-paper-subtle disabled:opacity-50"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Dismiss
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="rounded-lg border border-rule px-4 py-2 text-xs font-semibold text-ink hover:bg-paper-subtle"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
