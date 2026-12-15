"use client";
import React, { useCallback, useEffect, useState } from "react";
import { Check, X, Loader2, UserCheck, Megaphone, AlertTriangle } from "lucide-react";
import {
  adminGetCitizenSubmissions,
  adminUpdateCitizenSubmission,
} from "@/utils/services/citizen.services";
import { formatDateToReadable } from "@/utils/helper/dateFormater";

const TYPE_TABS = [
  { id: "", label: "All Submissions" },
  { id: "reporter_application", label: "Reporter Applications" },
  { id: "citizen_story", label: "Citizen Stories" },
  { id: "public_issue", label: "Public Issues" },
];

export default function CitizenModerationPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submissionType, setSubmissionType] = useState("");
  const [statusFilter, setStatusFilter] = useState("pending");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [updatingId, setUpdatingId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminGetCitizenSubmissions({
        submissionType: submissionType || undefined,
        status: statusFilter || undefined,
        page,
        limit: 15,
      });
      setItems(res?.data?.data || []);
      setPages(res?.data?.pagination?.pages || 1);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [submissionType, statusFilter, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDecision = async (id, nextStatus) => {
    setUpdatingId(id);
    try {
      await adminUpdateCitizenSubmission(id, { status: nextStatus });
      await loadData();
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-[80vh] space-y-6 p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Citizen Desk &amp; Reporter Applications
          </h1>
          <p className="text-xs text-ink-muted">
            All citizen stories, civic issues, and reporter applications remain PENDING until editorial approval.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-rule bg-paper-card px-3 py-2 text-xs font-semibold text-ink"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending Review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="flex flex-wrap gap-2">
        {TYPE_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setSubmissionType(tab.id);
              setPage(1);
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              submissionType === tab.id
                ? "bg-brand text-white"
                : "border border-rule bg-paper-card text-ink-secondary hover:border-brand"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-sm text-ink-muted">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand" />
          Loading submissions...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-rule bg-paper-card p-12 text-center text-sm text-ink-muted">
          No citizen submissions match this filter.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item._id}
              className="rounded-xl border border-rule bg-paper-card p-5 shadow-editorial"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-0.5 font-bold text-brand">
                      {item.submissionType === "reporter_application" && (
                        <UserCheck className="h-3 w-3" />
                      )}
                      {item.submissionType === "citizen_story" && (
                        <Megaphone className="h-3 w-3" />
                      )}
                      {item.submissionType === "public_issue" && (
                        <AlertTriangle className="h-3 w-3" />
                      )}
                      {item.submissionType.replace("_", " ").toUpperCase()}
                    </span>
                    <span className="font-mono text-xs text-ink-muted">
                      {item.referenceNumber}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        item.status === "approved"
                          ? "bg-emerald-500/15 text-emerald-600"
                          : item.status === "rejected"
                          ? "bg-red-500/15 text-red-600"
                          : "bg-amber-500/15 text-amber-600"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <h2 className="font-serif text-lg font-bold text-ink">
                    {item.headline || `${item.fullName} — Reporter Application`}
                  </h2>
                  <p className="text-xs text-ink-muted">
                    By <strong className="text-ink">{item.fullName}</strong> •{" "}
                    {item.taluka}, {item.district}
                    {item.village ? ` (${item.village})` : ""} •{" "}
                    {formatDateToReadable(item.createdAt)} • Mobile: {item.mobile}
                  </p>
                  <p className="mt-2 whitespace-pre-line text-sm text-ink-secondary">
                    {item.description || item.bio}
                  </p>
                  {item.experience && (
                    <p className="text-xs text-ink-muted">
                      <strong>Experience:</strong> {item.experience}
                    </p>
                  )}
                  {(item.profilePhotoUrl || item.mediaUrls?.[0]) && (
                    <a
                      href={item.profilePhotoUrl || item.mediaUrls[0]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-xs font-semibold text-brand hover:underline"
                    >
                      View Uploaded Attachment →
                    </a>
                  )}
                </div>

                {item.status === "pending" && (
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      disabled={updatingId === item._id}
                      onClick={() => handleDecision(item._id, "approved")}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      disabled={updatingId === item._id}
                      onClick={() => handleDecision(item._id, "rejected")}
                      className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      <X className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-between pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-md border border-rule px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
          >
            Prev
          </button>
          <span className="text-xs text-ink-muted">
            Page {page} of {pages}
          </span>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-md border border-rule px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
