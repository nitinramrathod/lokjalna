"use client";
import React, { useEffect, useState } from "react";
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

export default function SubmissionsList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await fetchSubmissions();
      setData(res?.data?.data || []);
    } catch (error) {
      console.error("Error fetching submissions:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteSubmission(id);
      fetchData();
    } catch (err) {
      console.error("Error deleting submission:", err);
    }
  };

  const formatShortDate = (val) => {
    if (!val) return "--";
    const d = new Date(val);
    return isNaN(d.getTime()) ? "--" : d.toISOString().split("T")[0];
  };

  return (
    <Table
      loading={loading}
      title="Reader Submissions"
      subtitle="News tips, enquiries, and writer applications from Contact Us"
      header={HEADER}
      columns={HEADER.length}
      noDataFound={!loading && data.length === 0}
    >
      {data.map((item, index) => (
        <tr key={item?._id || index} className="hover:bg-paper/70">
          <td className="font-medium text-ink-muted">{index + 1}</td>
          <td className="font-semibold text-ink">{item?.name || "--"}</td>
          <td className="font-medium text-ink">{item?.title || "--"}</td>
          <td className="max-w-xs truncate" title={item?.message}>
            {item?.message || "--"}
          </td>
          <td className="tabular-nums">{item?.mobile || "--"}</td>
          <td>{item?.email || "--"}</td>
          <td className="tabular-nums">{formatShortDate(item?.createdAt)}</td>
          <td>
            <DeleteButton
              type="DELETE"
              onClick={() => handleDelete(item?._id)}
            />
          </td>
        </tr>
      ))}
    </Table>
  );
}
