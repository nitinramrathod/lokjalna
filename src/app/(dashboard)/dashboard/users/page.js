"use client";
import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Search } from "lucide-react";
import AddUser from "@/components/dashboard/AddUser";
import DeleteButton from "@/components/dashboard/common";
import Offcanvas from "@/components/dashboard/offcanvas/Offcanvas";
import Table from "@/components/dashboard/table/Table";
import Badge from "@/components/ui/Badge";
import useAuth from "@/utils/helper/useAuth";
import { deleteUser, fetchUsers } from "@/utils/services/dashboard.services";

const HEADER = [
  { title: "Sr. No.", minWidth: "70px" },
  { title: "Avatar", minWidth: "70px" },
  { title: "Name", minWidth: "150px" },
  { title: "Role", minWidth: "100px" },
  { title: "Email", minWidth: "180px" },
  { title: "Created On", minWidth: "120px" },
  { title: "Actions", minWidth: "110px" },
];

const LIMIT = 10;

export default function UsersList() {
  const currentUser = useAuth();
  const isAdmin = currentUser?.role === "admin";
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: LIMIT, total: 0, pages: 1 });
  const [filters, setFilters] = useState({ search: "", role: "" });
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [editId, setEditId] = useState(null);

  const fetchData = useCallback(
    async (pageNum = 1, activeFilters = filters) => {
      setLoading(true);
      try {
        const params = { page: pageNum, limit: LIMIT };
        if (activeFilters.search) params.search = activeFilters.search;
        if (activeFilters.role) params.role = activeFilters.role;
        const res = await fetchUsers(params);
        setData(res?.data?.data || []);
        if (res?.data?.pagination) {
          setPagination(res.data.pagination);
        }
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  useEffect(() => {
    fetchData(1, filters);
  }, [fetchData, filters]);

  const hideCanvas = () => {
    setShow(false);
    setEditId(null);
  };

  const handleEdit = (id) => {
    setEditId(id);
    setShow(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteUser(id);
      fetchData(pagination.page, filters);
    } catch (err) {
      console.error("Error deleting user:", err);
    }
  };

  const formatShortDate = (val) => {
    if (!val) return "--";
    const d = new Date(val);
    return isNaN(d.getTime()) ? "--" : d.toISOString().split("T")[0];
  };

  const filterBar = (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative flex-1 min-w-[200px] max-w-xs">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
        <input
          type="search"
          value={filters.search}
          onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
          placeholder="Search name, email, or mobile..."
          className="h-9 w-full rounded-lg border border-rule bg-paper pl-8 pr-3 text-xs text-ink focus:border-brand focus:outline-none"
        />
      </div>

      <select
        value={filters.role}
        onChange={(e) => setFilters((p) => ({ ...p, role: e.target.value }))}
        className="h-9 rounded-lg border border-rule bg-paper px-3 text-xs text-ink focus:border-brand focus:outline-none"
      >
        <option value="">All Roles</option>
        <option value="admin">Admin</option>
        <option value="editor">Editor</option>
        <option value="writer">Writer</option>
        <option value="reader">Reader</option>
      </select>
    </div>
  );

  return (
    <>
      <Table
        loading={loading}
        title="Users & Editorial Team"
        subtitle="Manage administrators, editors, writers, and reader accounts"
        filters={filterBar}
        pagination={pagination}
        onPageChange={(nextPage) => fetchData(nextPage, filters)}
        header={HEADER}
        columns={HEADER.length}
        noDataFound={!loading && data.length === 0}
        addButton={
          isAdmin
            ? {
                text: "Add User",
                onClick: () => {
                  setEditId(null);
                  setShow(true);
                },
                type: "button",
              }
            : undefined
        }
      >
        {data.map((item, index) => (
          <tr key={item?._id || index} className="hover:bg-paper/70">
            <td className="font-medium text-ink-muted">
              {(pagination.page - 1) * pagination.limit + index + 1}
            </td>
            <td>
              <Image
                src={
                  item?.image ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    item?.name || "U"
                  )}&background=B91C1C&color=fff`
                }
                alt={item?.name || "User"}
                width={36}
                height={36}
                unoptimized
                referrerPolicy="no-referrer"
                className="h-9 w-9 rounded-full object-cover border border-rule"
              />
            </td>
            <td className="font-semibold text-ink">{item?.name || "--"}</td>
            <td>
              <Badge tone={item?.role === "admin" ? "brand" : "neutral"} className="capitalize">
                {item?.role === "publisher" ? "writer" : item?.role || "reader"}
              </Badge>
            </td>
            <td className="text-ink-secondary">{item?.email || "--"}</td>
            <td className="tabular-nums">{formatShortDate(item?.createdAt)}</td>
            <td>
              {isAdmin ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(item?._id)}
                    className="rounded-md border border-rule bg-paper px-2.5 py-1 text-xs font-medium text-ink-secondary hover:border-brand hover:text-brand"
                  >
                    Edit
                  </button>
                  <DeleteButton onClick={() => handleDelete(item?._id)} />
                </div>
              ) : (
                <span className="text-xs text-ink-muted">View only</span>
              )}
            </td>
          </tr>
        ))}
      </Table>

      <Offcanvas
        show={show}
        handleClose={hideCanvas}
        title={editId ? "Edit User" : "Add User"}
      >
        <AddUser
          id={editId}
          callback={() => fetchData(pagination.page, filters)}
          handleClose={hideCanvas}
        />
      </Offcanvas>
    </>
  );
}
