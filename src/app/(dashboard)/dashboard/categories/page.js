"use client";
import React, { useEffect, useState } from "react";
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

export default function CategoryList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);

  const fetchData = async () => {
    try {
      const res = await fetchCategories();
      setData(res?.data?.data || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteCategory(id);
      fetchData();
    } catch (err) {
      console.error("Error deleting category:", err);
    }
  };

  const formatShortDate = (val) => {
    if (!val) return "--";
    const d = new Date(val);
    return isNaN(d.getTime()) ? "--" : d.toISOString().split("T")[0];
  };

  return (
    <>
      <Table
        loading={loading}
        title="Categories"
        subtitle="Organize news stories into editorial sections"
        header={HEADER}
        columns={HEADER.length}
        noDataFound={!loading && data.length === 0}
        addButton={{
          type: "button",
          text: "Create Category",
          onClick: () => setShow(true),
        }}
      >
        {data.map((item, index) => (
          <tr key={item?._id || index} className="hover:bg-paper/70">
            <td className="font-medium text-ink-muted">{index + 1}</td>
            <td className="font-semibold text-ink">{item?.name || "--"}</td>
            <td className="font-mono text-xs text-ink-muted">{item?._id}</td>
            <td className="tabular-nums">{formatShortDate(item?.createdAt)}</td>
            <td>
              <DeleteButton onClick={() => handleDelete(item?._id)} />
            </td>
          </tr>
        ))}
      </Table>

      <Offcanvas
        show={show}
        handleClose={() => setShow(false)}
        title="Create Category"
      >
        <AddCategory handleClose={() => setShow(false)} callback={fetchData} />
      </Offcanvas>
    </>
  );
}
