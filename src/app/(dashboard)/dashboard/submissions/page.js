"use client";
import React, { useCallback, useEffect, useState } from "react";
import { Search, Eye, X } from "lucide-react";
import DeleteButton from "@/components/dashboard/common";
import Table from "@/components/dashboard/table/Table";
import {
  deleteSubmission,
  fetchSubmissions,
} from "@/utils/services/dashboard.services";

const HEADER = [
  { title: "Sr. No.", minWidth: "70px" },
  { title: "Name", minWidth: "140px" },
  { title: "Subject", minWidth: "160px" },
  { title: "Message", minWidth: "240px" },
  { title: "Mobile", minWidth: "120px" },
  { title: "Email", minWidth: "160px" },
  { title: "Submitted On", minWidth: "120px" },
  { title: "Action", minWidth: "90px" },
];

const LIMIT = 10;

export default function SubmissionsList() {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: LIMIT, total: 0, pages: 1 });
  const [filters, setFilters] = useState({ search: "", start_date: "", end_date: "" });
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);

  const fetchData = useCallback(
    async (pageNum = 1, activeFilters = filters) => {
      setLoading(true);
      try {
        const params = { page: pageNum, limit: LIMIT };
        if (activeFilters.search) params.search = activeFilters.search;
        if (activeFilters.start_date) params.start_date = activeFilters.start_date;
        if (activeFilters.end_date) params.end_date = activeFilters.end_date;
        const res = await fetchSubmissions(params);
        setData(res?.data?.data || []);
        if (res?.data?.pagination) {
          setPagination(res.data.pagination);
        }
      } catch (error) {
        console.error("Error fetching submissions:", error);
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  useEffect(() => {
    fetchData(1, filters);
  }, [fetchData, filters]);

  const handleDelete = async (id) => {
    try {
      await deleteSubmission(id);
      fetchData(pagination.page, filters);
    } catch (err) {
      console.error("Error deleting submission:", err);
    }
  };

  const formatShortDate = (val) => {
    if (!val) return "--";
    const d = new Date(val);
    return isNaN(d.getTime()) ? "--" : d.toISOString().split("T")[0];
  };

  const filterBar = (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
        <input
          type="search"
          value={filters.search}
          onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
          placeholder="Search name, email, or subject..."
          className="h-9 w-full rounded-lg border border-rule bg-paper pl-8 pr-3 text-xs text-ink focus:border-brand focus:outline-none"
        />
      </div>
      <input
        type="date"
        aria-label="From date"
        value={filters.start_date}
        onChange={(e) => setFilters((p) => ({ ...p, start_date: e.target.value }))}
        className="h-9 rounded-lg border border-rule bg-paper px-3 text-xs text-ink focus:border-brand focus:outline-none"
      />
      <input
        type="date"
        aria-label="To date"
        value={filters.end_date}
        onChange={(e) => setFilters((p) => ({ ...p, end_date: e.target.value }))}
        className="h-9 rounded-lg border border-rule bg-paper px-3 text-xs text-ink focus:border-brand focus:outline-none"
      />
    </div>
  );

  return (
    <>
    <Table
      loading={loading}
      title="Reader Submissions"
      subtitle="News tips, enquiries, and writer applications from Contact Us"
      filters={filterBar}
      pagination={pagination}
      onPageChange={(nextPage) => fetchData(nextPage, filters)}
      header={HEADER}
      columns={HEADER.length}
      noDataFound={!loading && data.length === 0}
    >
      {data.map((item, index) => (
        <tr key={item?._id || index} className="hover:bg-paper/70">
          <td className="font-medium text-ink-muted">
            {(pagination.page - 1) * pagination.limit + index + 1}
          </td>
          <td className="font-semibold text-ink">{item?.name || "--"}</td>
          <td className="font-medium text-ink-secondary">{item?.title || "--"}</td>
          <td className="max-w-xs truncate text-xs text-ink-muted">{item?.message || "--"}</td>
          <td className="tabular-nums">{item?.mobile || "--"}</td>
          <td>{item?.email || "--"}</td>
          <td className="tabular-nums">{formatShortDate(item?.createdAt)}</td>
          <td>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedItem(item)}
                title="View details"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-rule bg-paper text-ink-secondary hover:border-brand hover:text-brand"
              >
                <Eye className="h-3.5 w-3.5" />
              </button>
              <DeleteButton onClick={() => handleDelete(item?._id)} />
            </div>
          </td>
        </tr>
      ))}
    </Table>

    {selectedItem && (
      <div
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      >
        <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-rule bg-paper-card p-6 shadow-editorial-lg">
          <div className="flex items-start justify-between border-b border-rule pb-3">
            <div>
              <h2 className="font-serif text-xl font-bold text-ink">
                {selectedItem.title || "Submission Detail"}
              </h2>
              <p className="text-xs text-ink-muted">
                Submitted on {formatShortDate(selectedItem.createdAt)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              aria-label="Close"
              className="rounded-lg p-1 text-ink-muted hover:bg-paper-subtle hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 space-y-3 text-sm">
            <div className="grid grid-cols-1 gap-2 rounded-xl border border-rule bg-paper p-3.5 text-xs sm:grid-cols-2">
              <div><strong>Name:</strong> {selectedItem.name || "--"}</div>
              <div><strong>Mobile:</strong> {selectedItem.mobile || "--"}</div>
              <div className="sm:col-span-2"><strong>Email:</strong> {selectedItem.email || "--"}</div>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Message
              </h3>
              <p className="mt-1.5 whitespace-pre-line rounded-xl border border-rule bg-paper p-4 text-sm text-ink">
                {selectedItem.message || "--"}
              </p>
            </div>
          </div>

          <div className="mt-5 flex justify-end border-t border-rule pt-3">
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
    </>
  );
}
