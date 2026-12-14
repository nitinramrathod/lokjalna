"use client";
import React, { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import AddCategory from "@/components/dashboard/AddCategory";
import DeleteButton from "@/components/dashboard/common";
import Offcanvas from "@/components/dashboard/offcanvas/Offcanvas";
import Table from "@/components/dashboard/table/Table";
import {
  deleteCategory,
  fetchCategories,
} from "@/utils/services/dashboard.services";

const HEADER = [
  { title: "Sr. No.", minWidth: "70px" },
  { title: "Name", minWidth: "160px" },
  { title: "ID", minWidth: "160px" },
  { title: "Created On", minWidth: "120px" },
  { title: "Action", minWidth: "90px" },
];

const LIMIT = 10;

export default function CategoryList() {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: LIMIT, total: 0, pages: 1 });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);

  const fetchData = useCallback(async (pageNum = 1, searchTerm = search) => {
    setLoading(true);
    try {
      const params = { page: pageNum, limit: LIMIT };
      if (searchTerm) params.search = searchTerm;
      const res = await fetchCategories(params);
      setData(res?.data?.data || []);
      if (res?.data?.pagination) {
        setPagination(res.data.pagination);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchData(1, search);
  }, [fetchData, search]);

  const handleDelete = async (id) => {
    try {
      await deleteCategory(id);
      fetchData(pagination.page, search);
    } catch (err) {
      console.error("Error deleting category:", err);
    }
  };

  const formatShortDate = (val) => {
    if (!val) return "--";
    const d = new Date(val);
    return isNaN(d.getTime()) ? "--" : d.toISOString().split("T")[0];
  };

  const filterBar = (
    <div className="relative max-w-xs">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Filter categories by name..."
        className="h-9 w-full rounded-lg border border-rule bg-paper pl-8 pr-3 text-xs text-ink focus:border-brand focus:outline-none"
      />
    </div>
  );

  return (
    <>
      <Table
        loading={loading}
        title="Categories"
        subtitle="Organize news stories into editorial sections"
        filters={filterBar}
        pagination={pagination}
        onPageChange={(nextPage) => fetchData(nextPage, search)}
        header={HEADER}
        columns={HEADER.length}
        noDataFound={!loading && data.length === 0}
        addButton={{
          text: "Add Category",
          onClick: () => setShow(true),
          type: "button",
        }}
      >
        {data.map((item, index) => (
          <tr key={item?._id || index} className="hover:bg-paper/70">
            <td className="font-medium text-ink-muted">
              {(pagination.page - 1) * pagination.limit + index + 1}
            </td>
            <td className="font-semibold text-ink">{item?.name || "--"}</td>
            <td className="font-mono text-xs text-ink-muted">{item?._id || "--"}</td>
            <td className="tabular-nums">{formatShortDate(item?.createdAt)}</td>
            <td>
              <DeleteButton onClick={() => handleDelete(item?._id)} />
            </td>
          </tr>
        ))}
      </Table>

      <Offcanvas show={show} handleClose={() => setShow(false)} title="Add Category">
        <AddCategory
          callback={() => fetchData(1, search)}
          handleClose={() => setShow(false)}
        />
      </Offcanvas>
    </>
  );
}
