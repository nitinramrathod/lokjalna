"use client";
import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Bookmark, Eye, Heart, Search } from "lucide-react";
import Table from "@/components/dashboard/table/Table";
import Badge from "@/components/ui/Badge";
import NewsRowActions from "@/components/dashboard/NewsRowActions";
import useAuth from "@/utils/helper/useAuth";
import {
  changeNewsStatus,
  fetchCategories,
} from "@/utils/services/dashboard.services";
import {
  adminGetNews,
  deleteNews,
  toggleNewsFlags,
} from "@/utils/services/news.services";

const NEWS_HEADER = [
  { title: "Sr. No.", minWidth: "70px" },
  { title: "Image", minWidth: "76px" },
  { title: "Title", minWidth: "260px" },
  { title: "Author", minWidth: "140px" },
  { title: "Publish Date", minWidth: "120px" },
  { title: "Category", minWidth: "130px" },
  { title: "Engagement", minWidth: "150px" },
  { title: "Status", minWidth: "100px" },
  { title: "Actions", minWidth: "160px" },
];

const AddButton = {
  href: "/dashboard/news/add",
  text: "Add News",
  type: "link",
};

const LIMIT = 10;

export default function NewsList() {
  const [data, setData] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: LIMIT, total: 0, pages: 1 });
  const [filters, setFilters] = useState({
    name: "",
    status: "",
    category: "",
    start_date: "",
    end_date: "",
  });
  const [loading, setLoading] = useState(true);
  const user = useAuth();
  const isEditorial = ["admin", "editor"].includes(user?.role);

  useEffect(() => {
    fetchCategories()
      .then((res) => setCategories(res?.data?.data || []))
      .catch(() => {});
  }, []);

  const fetchData = useCallback(
    async (pageNum = 1, activeFilters = filters) => {
      setLoading(true);
      try {
        const params = { page: pageNum, limit: LIMIT, type: "news" };
        if (activeFilters.name) params.name = activeFilters.name;
        if (activeFilters.status) params.status = activeFilters.status;
        if (activeFilters.category) params.category = activeFilters.category;
        if (activeFilters.start_date) params.start_date = activeFilters.start_date;
        if (activeFilters.end_date) params.end_date = activeFilters.end_date;

        const res = await adminGetNews(params);
        setData(res?.data?.data || []);
        if (res?.data?.pagination) {
          setPagination(res.data.pagination);
        }
      } catch (error) {
        console.error("Error fetching news:", error);
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  useEffect(() => {
    fetchData(1, filters);
  }, [fetchData, filters]);

  const handleChangeStatus = async (id, currentStatus) => {
    const status =
      currentStatus === "pending" || currentStatus === "inactive"
        ? "active"
        : "inactive";
    try {
      await changeNewsStatus(id, { status });
      fetchData(pagination.page, filters);
    } catch (err) {
      console.error("Error changing status:", err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNews(id);
      fetchData(pagination.page, filters);
    } catch (error) {
      console.error("Error deleting news:", error);
    }
  };

  const handleToggleBreaking = async (id, isBreaking) => {
    try {
      await toggleNewsFlags(id, { isBreaking });
      fetchData(pagination.page, filters);
    } catch (error) {
      console.error("Error updating breaking flag:", error);
    }
  };

  const handleToggleFeatured = async (id, isFeatured) => {
    try {
      await toggleNewsFlags(id, { isFeatured });
      fetchData(pagination.page, filters);
    } catch (error) {
      console.error("Error updating featured flag:", error);
    }
  };

  const formatShortDate = (val) => {
    if (!val) return "--";
    const d = new Date(val);
    return isNaN(d.getTime()) ? "--" : d.toISOString().split("T")[0];
  };

  const filterBar = (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
        <input
          type="search"
          value={filters.name}
          onChange={(e) => setFilters((p) => ({ ...p, name: e.target.value }))}
          placeholder="Search title..."
          className="h-9 w-full rounded-lg border border-rule bg-paper pl-8 pr-3 text-xs text-ink focus:border-brand focus:outline-none"
        />
      </div>

      <select
        value={filters.category}
        onChange={(e) => setFilters((p) => ({ ...p, category: e.target.value }))}
        className="h-9 rounded-lg border border-rule bg-paper px-3 text-xs text-ink focus:border-brand focus:outline-none"
      >
        <option value="">All Categories</option>
        {categories.map((cat) => (
          <option key={cat._id} value={cat._id}>
            {cat.name}
          </option>
        ))}
      </select>

      <select
        value={filters.status}
        onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}
        className="h-9 rounded-lg border border-rule bg-paper px-3 text-xs text-ink focus:border-brand focus:outline-none"
      >
        <option value="">All Statuses</option>
        <option value="active">Active</option>
        <option value="pending">Pending</option>
        <option value="inactive">Inactive</option>
        <option value="rejected">Rejected</option>
      </select>

      <input
        type="date"
        aria-label="From date"
        value={filters.start_date}
        onChange={(e) => setFilters((p) => ({ ...p, start_date: e.target.value }))}
        className="h-9 rounded-lg border border-rule bg-paper px-3 text-xs text-ink focus:border-brand focus:outline-none"
      />

      <div className="flex items-center gap-2">
        <input
          type="date"
          aria-label="To date"
          value={filters.end_date}
          onChange={(e) => setFilters((p) => ({ ...p, end_date: e.target.value }))}
          className="h-9 flex-1 rounded-lg border border-rule bg-paper px-3 text-xs text-ink focus:border-brand focus:outline-none"
        />
        {(filters.name ||
          filters.status ||
          filters.category ||
          filters.start_date ||
          filters.end_date) && (
          <button
            type="button"
            onClick={() =>
              setFilters({ name: "", status: "", category: "", start_date: "", end_date: "" })
            }
            className="text-xs font-semibold text-brand hover:underline shrink-0"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );

  return (
    <Table
      title="News Management"
      subtitle="Create, edit, publish, and moderate news stories"
      loading={loading}
      addButton={AddButton}
      filters={filterBar}
      pagination={pagination}
      onPageChange={(nextPage) => fetchData(nextPage, filters)}
      header={NEWS_HEADER}
      columns={NEWS_HEADER.length}
      noDataFound={!loading && data.length === 0}
    >
      {data.map((item, index) => (
        <tr key={item?._id || index} className="hover:bg-paper/70">
          <td className="font-medium text-ink-muted">
            {(pagination.page - 1) * pagination.limit + index + 1}
          </td>
          <td>
            <Link
              href={`/dashboard/news/${item?._id}`}
              className="relative block h-9 w-12 overflow-hidden rounded border border-rule bg-paper"
            >
              <Image
                src={item?.image || "/images/placeholders/card-placeholder.png"}
                alt={item?.name || "News thumbnail"}
                fill
                sizes="48px"
                className="object-cover"
              />
            </Link>
          </td>
          <td>
            <Link
              href={`/dashboard/news/${item?._id}`}
              className="line-clamp-2 font-semibold text-ink hover:text-brand hover:underline"
            >
              {item?.name || "--"}
            </Link>
          </td>
          <td>{item?.author_name || "--"}</td>
          <td className="tabular-nums">{formatShortDate(item?.publish_date)}</td>
          <td>{item?.category?.name || "--"}</td>
          <td>
            <div className="flex items-center gap-3 text-xs font-medium text-ink-muted tabular-nums">
              <span className="inline-flex items-center gap-1" title="Views">
                <Eye className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                {Number(item?.views ?? 0).toLocaleString()}
              </span>
              <span className="inline-flex items-center gap-1" title="Likes">
                <Heart className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                {Number(item?.likesCount ?? 0).toLocaleString()}
              </span>
              <span className="inline-flex items-center gap-1" title="Saved">
                <Bookmark className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                {Number(item?.saveCount ?? 0).toLocaleString()}
              </span>
            </div>
          </td>
          <td>
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone={item?.status === "active" ? "success" : "warning"}>
                {item?.status || "pending"}
              </Badge>
              {item?.isBreaking && (
                <Badge tone="brand">Breaking</Badge>
              )}
              {item?.isFeatured && (
                <Badge tone="neutral">Hero</Badge>
              )}
            </div>
          </td>
          <td>
            <NewsRowActions
              item={item}
              editHref={`/dashboard/news/${item?._id}`}
              isEditorial={isEditorial}
              onToggleStatus={handleChangeStatus}
              onToggleBreaking={handleToggleBreaking}
              onToggleFeatured={handleToggleFeatured}
              onDelete={handleDelete}
            />
          </td>
        </tr>
      ))}
    </Table>
  );
}
