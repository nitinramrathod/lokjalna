"use client";
import React, { useEffect, useState } from "react";
import { Loader2, History } from "lucide-react";
import { adminGetActivityLogs } from "@/utils/services/citizen.services";
import { formatDateToReadable } from "@/utils/helper/dateFormater";

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    adminGetActivityLogs({ page, limit: 25 })
      .then((res) => {
        setLogs(res?.data?.data || []);
        setPages(res?.data?.pagination?.pages || 1);
      })
      .catch(() => setLogs([]))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="min-h-[80vh] space-y-6 p-4 sm:p-6">
      <div className="flex items-center gap-2.5">
        <History className="h-6 w-6 text-brand" />
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Editorial Activity Logs
          </h1>
          <p className="text-xs text-ink-muted">
            Audit trail of newsroom creates, updates, approvals, deletions, and moderation actions.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-sm text-ink-muted">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand" />
          Loading activity logs...
        </div>
      ) : logs.length === 0 ? (
        <div className="rounded-xl border border-rule bg-paper-card p-12 text-center text-sm text-ink-muted">
          No activity recorded yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-rule bg-paper-card shadow-editorial">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-rule bg-paper-subtle text-[11px] uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {logs.map((log) => (
                <tr key={log._id} className="hover:bg-paper-subtle/50">
                  <td className="whitespace-nowrap px-4 py-3 text-ink-muted">
                    {formatDateToReadable(log.createdAt)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-ink">
                    {log.actorName}{" "}
                    <span className="text-[10px] uppercase text-ink-muted">
                      ({log.actorRole})
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-bold uppercase text-brand">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-ink-secondary">{log.entityType}</td>
                  <td className="px-4 py-3 text-ink-secondary">{log.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-between pt-2">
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
