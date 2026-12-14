import React from "react";
import Link from "next/link";
import { Plus, Inbox, ChevronLeft, ChevronRight } from "lucide-react";
import Button from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

export default function Table({
  title = "List",
  subtitle,
  header = [],
  children,
  addButton,
  filters,
  pagination,
  onPageChange,
  loading = false,
  noDataFound = false,
  columns,
}) {
  const colCount = columns || header.length || 5;
  const page = pagination?.page || 1;
  const pages = pagination?.pages || 1;
  const total = pagination?.total || 0;
  const limit = pagination?.limit || 10;

  return (
    <div className="flex min-h-[80vh] flex-col overflow-hidden rounded-xl border border-rule bg-paper-card shadow-editorial">
      {/* Table Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule px-5 py-4 sm:px-6">
        <div>
          <h1 className="font-serif text-xl font-bold text-ink sm:text-2xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>
          )}
        </div>

        {addButton && (
          addButton.type === "link" ? (
            <Link
              href={addButton.href}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-brand px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-hover"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {addButton.text}
            </Link>
          ) : (
            <Button onClick={addButton.onClick}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {addButton.text}
            </Button>
          )
        )}
      </div>

      {/* Optional Filter Bar */}
      {filters && (
        <div className="border-b border-rule bg-paper-subtle/60 px-5 py-3.5 sm:px-6">
          {filters}
        </div>
      )}

      {/* Responsive Table */}
      <div className="flex-1 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-rule bg-paper-subtle text-xs font-semibold uppercase tracking-wider text-ink-muted">
              {header.map((col, idx) => (
                <th
                  key={idx}
                  style={col.minWidth ? { minWidth: col.minWidth } : undefined}
                  className="px-4 py-3.5 first:pl-6 last:pr-6"
                >
                  {col.title}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-rule/70 bg-paper-card text-ink-secondary [&_td]:px-4 [&_td]:py-3.5 [&_td:first-child]:pl-6 [&_td:last-child]:pr-6">
            {loading ? (
              Array.from({ length: 5 }).map((_, rowIdx) => (
                <tr key={rowIdx}>
                  {Array.from({ length: colCount }).map((__, colIdx) => (
                    <td key={colIdx}>
                      <Skeleton className="h-4 w-full max-w-[140px]" />
                    </td>
                  ))}
                </tr>
              ))
            ) : noDataFound ? (
              <tr>
                <td colSpan={colCount} className="py-12 text-center">
                  <Inbox className="mx-auto h-9 w-9 text-ink-faint" aria-hidden="true" />
                  <p className="mt-2 font-medium text-ink">No records found</p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Try adjusting your filters or create a new record.
                  </p>
                </td>
              </tr>
            ) : (
              children
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {pagination && total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule bg-paper-subtle/40 px-5 py-3.5 text-xs text-ink-muted sm:px-6">
          <span>
            Showing <strong className="text-ink">{(page - 1) * limit + 1}</strong>–
            <strong className="text-ink">{Math.min(page * limit, total)}</strong> of{" "}
            <strong className="text-ink">{total}</strong>
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange?.(page - 1)}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-rule bg-paper-card px-2.5 font-medium text-ink-secondary hover:border-brand disabled:opacity-45"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <span className="px-2 font-medium text-ink">
              Page {page} of {Math.max(1, pages)}
            </span>
            <button
              type="button"
              disabled={page >= pages}
              onClick={() => onPageChange?.(page + 1)}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-rule bg-paper-card px-2.5 font-medium text-ink-secondary hover:border-brand disabled:opacity-45"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
