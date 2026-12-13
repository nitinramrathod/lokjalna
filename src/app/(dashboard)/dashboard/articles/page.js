"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import Table from "@/components/dashboard/table/Table";
import Badge from "@/components/ui/Badge";
import DeleteButton from "@/components/dashboard/common";
import useAuth from "@/utils/helper/useAuth";
import { changeNewsStatus } from "@/utils/services/dashboard.services";
import { adminGetArticles, deleteNews } from "@/utils/services/news.services";

const ARTICLES_HEADER = [
  { title: "Sr. No.", minWidth: "70px" },
  { title: "Title", minWidth: "280px" },
  { title: "Author", minWidth: "140px" },
  { title: "Publish Date", minWidth: "120px" },
  { title: "Category", minWidth: "130px" },
  { title: "Status", minWidth: "100px" },
  { title: "Actions", minWidth: "160px" },
];

const AddButton = {
  href: "/dashboard/articles/add",
  text: "Add Article",
  type: "link",
};

export default function ArticlesList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = useAuth();
  const isAdmin = user?.role === "admin";

  const fetchData = async () => {
    try {
      const res = await adminGetArticles();
      setData(res?.data?.data || []);
    } catch (error) {
      console.error("Error fetching articles:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChangeStatus = async (id, currentStatus) => {
    const status =
      currentStatus === "pending" || currentStatus === "inactive"
        ? "active"
        : "inactive";
    try {
      await changeNewsStatus(id, { status });
      fetchData();
    } catch (err) {
      console.error("Error changing article status:", err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNews(id);
      fetchData();
    } catch (error) {
      console.error("Error deleting article:", error);
    }
  };

  const formatShortDate = (val) => {
    if (!val) return "--";
    const d = new Date(val);
    return isNaN(d.getTime()) ? "--" : d.toISOString().split("T")[0];
  };

  return (
    <Table
      title="Articles List"
      subtitle="Long-form editorial articles and opinion pieces"
      loading={loading}
      addButton={AddButton}
      header={ARTICLES_HEADER}
      columns={ARTICLES_HEADER.length}
      noDataFound={!loading && data.length === 0}
    >
      {data.map((item, index) => (
        <tr key={item?._id || index} className="hover:bg-paper/70">
          <td className="font-medium text-ink-muted">{index + 1}</td>
          <td>
            <Link
              href={`/dashboard/articles/${item?._id}`}
              className="line-clamp-2 font-semibold text-ink hover:text-brand hover:underline"
            >
              {item?.name || "--"}
            </Link>
          </td>
          <td>{item?.author_name || "--"}</td>
          <td className="tabular-nums">{formatShortDate(item?.publish_date)}</td>
          <td>{item?.category?.name || "--"}</td>
          <td>
            <Badge
              tone={
                item?.status === "active"
                  ? "success"
                  : item?.status === "pending"
                  ? "warning"
                  : "neutral"
              }
            >
              {item?.status || "--"}
            </Badge>
          </td>
          <td>
            <div className="flex items-center gap-2">
              <Link
                href={`/dashboard/articles/${item?._id}`}
                className="inline-flex h-8 items-center rounded-md border border-rule bg-paper-card px-2.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-brand hover:text-brand"
              >
                Edit
              </Link>
              {isAdmin && (
                <>
                  <button
                    type="button"
                    onClick={() => handleChangeStatus(item?._id, item?.status)}
                    className="inline-flex h-8 items-center rounded-md border border-rule bg-paper-subtle px-2.5 text-xs font-semibold text-ink transition-colors hover:border-ink/40"
                  >
                    {item?.status === "active" ? "Deactivate" : "Activate"}
                  </button>
                  <DeleteButton
                    type="DELETE"
                    onClick={() => handleDelete(item?._id)}
                  />
                </>
              )}
            </div>
          </td>
        </tr>
      ))}
    </Table>
  );
}
