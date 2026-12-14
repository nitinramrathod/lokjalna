"use client";
import React, { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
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
            <DeleteButton onClick={() => handleDelete(item?._id)} />
          </td>
        </tr>
      ))}
    </Table>
  );
}
