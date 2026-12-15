"use client";
import React, { useState } from "react";
import { Flag, X, CheckCircle2, Loader2 } from "lucide-react";
import { submitCorrectionReport } from "@/utils/services/citizen.services";

export default function ReportCorrectionModal({ newsId, articleTitle }) {
  const [open, setOpen] = useState(false);
  const [issueType, setIssueType] = useState("factual_error");
  const [reporterName, setReporterName] = useState("");
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await submitCorrectionReport({
        newsId,
        issueType,
        reporterName: reporterName.trim() || "Reader",
        email: email.trim(),
        description: description.trim(),
      });
      setDone(true);
    } catch (err) {
      setError(
        err?.response?.data?.message || "Failed to send correction report."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setDone(false);
          setError("");
        }}
        className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-paper-card px-3.5 py-2 text-xs font-semibold text-ink-secondary transition-colors hover:border-brand hover:text-brand print:hidden"
      >
        <Flag className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
        Report an Error / Correction
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-rule bg-paper-card p-6 shadow-editorial-lg">
            <div className="flex items-center justify-between border-b border-rule pb-3">
              <h3 className="font-serif text-lg font-bold text-ink">
                Report an Error or Correction
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-ink-muted hover:bg-paper-subtle hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {done ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
                <p className="mt-3 text-sm font-semibold text-ink">
                  Thank you for helping us stay accurate.
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Our editorial desk will review your feedback shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="mt-4 rounded-md bg-brand px-4 py-2 text-xs font-semibold text-white"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
                <p className="line-clamp-1 text-xs text-ink-muted">
                  Article: <strong>{articleTitle}</strong>
                </p>
                {error && (
                  <p className="rounded-lg bg-red-500/10 p-2.5 text-xs text-red-600">
                    {error}
                  </p>
                )}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-secondary">
                    Issue Type
                  </label>
                  <select
                    value={issueType}
                    onChange={(e) => setIssueType(e.target.value)}
                    className="w-full rounded-lg border border-rule bg-paper px-3 py-2 text-xs text-ink"
                  >
                    <option value="factual_error">Factual Error</option>
                    <option value="typo">Spelling / Name Error</option>
                    <option value="attribution">Missing / Wrong Attribution</option>
                    <option value="privacy">Privacy Concern</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Your Name (Optional)"
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    className="rounded-lg border border-rule bg-paper px-3 py-2 text-xs text-ink"
                  />
                  <input
                    type="email"
                    placeholder="Email (Optional)"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded-lg border border-rule bg-paper px-3 py-2 text-xs text-ink"
                  />
                </div>
                <textarea
                  rows={4}
                  required
                  minLength={10}
                  placeholder="Describe what needs to be corrected..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-rule bg-paper px-3 py-2 text-xs text-ink"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-hover disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Submit Correction Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
