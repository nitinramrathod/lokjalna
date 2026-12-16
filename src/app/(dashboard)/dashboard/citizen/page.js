"use client";
import React, { useCallback, useEffect, useState } from "react";
import {
  Check,
  X,
  Loader2,
  UserCheck,
  Megaphone,
  AlertTriangle,
  Eye,
  MapPin,
  Phone,
  Mail,
  Calendar,
} from "lucide-react";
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

const TYPE_CHIP = {
  reporter_application: {
    label: "Reporter Application",
    cls: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30",
    Icon: UserCheck,
  },
  citizen_story: {
    label: "Citizen Story",
    cls: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30",
    Icon: Megaphone,
  },
  public_issue: {
    label: "Public Issue",
    cls: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30",
    Icon: AlertTriangle,
  },
};

const STATUS_CHIP = {
  pending: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30",
  approved: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30",
  rejected: "bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/30",
};

export default function CitizenModerationPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submissionType, setSubmissionType] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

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
            Citizen Desk &amp; Reporter Applications
          </h1>
          <p className="text-xs text-ink-muted">
            Review Reporter Applications, Citizen Stories, and Public Issues submitted from the website.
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
          {items.map((item) => {
            const typeMeta = TYPE_CHIP[item.submissionType] || {
              label: item.submissionType,
              cls: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 border border-zinc-500/30",
              Icon: Megaphone,
            };
            const TypeIcon = typeMeta.Icon;

            return (
              <div
                key={item._id}
                className="rounded-xl border border-rule bg-paper-card p-5 shadow-editorial"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${typeMeta.cls}`}
                      >
                        <TypeIcon className="h-3 w-3" />
                        {typeMeta.label}
                      </span>
                      <span className="font-mono text-xs text-ink-muted">
                        {item.referenceNumber}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          STATUS_CHIP[item.status] || STATUS_CHIP.pending
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <h2 className="font-serif text-lg font-bold text-ink">
                      {item.headline || `${item.fullName} — Reporter Application`}
                    </h2>
                    <p className="text-xs text-ink-muted">
                      By <strong className="text-ink">{item.fullName}</strong> &bull;{" "}
                      {item.taluka}, {item.district}
                      {item.village ? ` (${item.village})` : ""} &bull;{" "}
                      {formatDateToReadable(item.createdAt)}
                    </p>
                    <p className="mt-2 line-clamp-2 text-sm text-ink-secondary">
                      {item.description || item.bio}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rule bg-paper px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand hover:text-brand"
                    >
                      <Eye className="h-3.5 w-3.5" /> View Detail
                    </button>
                    {item.status === "pending" && (
                      <>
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
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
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

      {/* Detail Modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-rule bg-paper-card p-6 shadow-editorial-lg">
            <div className="flex items-start justify-between gap-4 border-b border-rule pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      TYPE_CHIP[selectedItem.submissionType]?.cls || ""
                    }`}
                  >
                    {TYPE_CHIP[selectedItem.submissionType]?.label ||
                      selectedItem.submissionType}
                  </span>
                  <span className="font-mono text-xs text-ink-muted">
                    {selectedItem.referenceNumber}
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
                  {selectedItem.headline ||
                    `${selectedItem.fullName} — Reporter Application`}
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
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-rule bg-paper p-4 sm:grid-cols-2 text-xs">
                <div className="flex items-center gap-2 text-ink">
                  <UserCheck className="h-4 w-4 text-brand" />
                  <span>
                    <strong>Name:</strong> {selectedItem.fullName}{" "}
                    {selectedItem.isAnonymous ? "(Confidentiality Requested)" : ""}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-ink">
                  <Phone className="h-4 w-4 text-brand" />
                  <span>
                    <strong>Mobile:</strong> {selectedItem.mobile}
                  </span>
                </div>
                {selectedItem.email && (
                  <div className="flex items-center gap-2 text-ink">
                    <Mail className="h-4 w-4 text-brand" />
                    <span>
                      <strong>Email:</strong> {selectedItem.email}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-ink">
                  <MapPin className="h-4 w-4 text-brand" />
                  <span>
                    <strong>Location:</strong> {selectedItem.taluka},{" "}
                    {selectedItem.district}
                    {selectedItem.village ? ` (${selectedItem.village})` : ""}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-ink-muted">
                  <Calendar className="h-4 w-4 text-brand" />
                  <span>
                    <strong>Submitted:</strong>{" "}
                    {formatDateToReadable(selectedItem.createdAt)}
                  </span>
                </div>
                {selectedItem.incidentDate && (
                  <div className="flex items-center gap-2 text-ink-muted">
                    <Calendar className="h-4 w-4 text-brand" />
                    <span>
                      <strong>Incident Date:</strong>{" "}
                      {formatDateToReadable(selectedItem.incidentDate)}
                    </span>
                  </div>
                )}
              </div>

              {(selectedItem.category || selectedItem.issueCategory) && (
                <div className="text-xs text-ink-secondary">
                  <strong>Category:</strong>{" "}
                  {selectedItem.issueCategory || selectedItem.category}
                </div>
              )}

              {(selectedItem.description || selectedItem.bio) && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    {selectedItem.submissionType === "reporter_application"
                      ? "Introduction / Bio"
                      : "Detailed Description"}
                  </h3>
                  <p className="mt-1.5 whitespace-pre-line rounded-xl border border-rule bg-paper p-4 text-sm leading-relaxed text-ink">
                    {selectedItem.description || selectedItem.bio}
                  </p>
                </div>
              )}

              {selectedItem.experience && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Journalism Experience
                  </h3>
                  <p className="mt-1 whitespace-pre-line text-sm text-ink-secondary">
                    {selectedItem.experience}
                  </p>
                </div>
              )}

              {selectedItem.languagesKnown?.length > 0 && (
                <div className="text-xs text-ink-secondary">
                  <strong>Languages:</strong>{" "}
                  {selectedItem.languagesKnown.join(", ")}
                </div>
              )}

              {selectedItem.areasOfInterest?.length > 0 && (
                <div className="text-xs text-ink-secondary">
                  <strong>Beats / Interests:</strong>{" "}
                  {selectedItem.areasOfInterest.join(", ")}
                </div>
              )}

              {selectedItem.sourceInfo && (
                <div className="text-xs text-ink-secondary">
                  <strong>Supporting Source:</strong> {selectedItem.sourceInfo}
                </div>
              )}

              {(selectedItem.profilePhotoUrl || selectedItem.mediaUrls?.length > 0) && (
                <div>
                  <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Attachments
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {[selectedItem.profilePhotoUrl, ...(selectedItem.mediaUrls || [])]
                      .filter(Boolean)
                      .map((url, idx) => (
                        <a
                          key={idx}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-paper px-3 py-2 text-xs font-semibold text-brand hover:underline"
                        >
                          Open Attachment {idx + 1} &rarr;
                        </a>
                      ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-rule pt-4">
              {selectedItem.status === "pending" && (
                <>
                  <button
                    type="button"
                    disabled={updatingId === selectedItem._id}
                    onClick={() => handleDecision(selectedItem._id, "approved")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    disabled={updatingId === selectedItem._id}
                    onClick={() => handleDecision(selectedItem._id, "rejected")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    <X className="h-3.5 w-3.5" /> Reject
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
