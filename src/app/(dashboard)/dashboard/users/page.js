"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import AddUser from "@/components/dashboard/AddUser";
import DeleteButton from "@/components/dashboard/common";
import Offcanvas from "@/components/dashboard/offcanvas/Offcanvas";
import Table from "@/components/dashboard/table/Table";
import Badge from "@/components/ui/Badge";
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

export default function UsersList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [editId, setEditId] = useState(null);

  const fetchData = async () => {
    try {
      const res = await fetchUsers();
      setData(res?.data?.data || []);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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
      fetchData();
    } catch (err) {
      console.error("Error deleting user:", err);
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
        title="Team &amp; Writers"
        subtitle="Manage admin and publisher accounts"
        header={HEADER}
        columns={HEADER.length}
        noDataFound={!loading && data.length === 0}
        addButton={{
          type: "button",
          text: "Create User",
          onClick: () => {
            setEditId(null);
            setShow(true);
          },
        }}
      >
        {data.map((item, index) => (
          <tr key={item?._id || index} className="hover:bg-paper/70">
            <td className="font-medium text-ink-muted">{index + 1}</td>
            <td>
              <div className="relative h-9 w-9 overflow-hidden rounded-full border border-rule bg-paper-subtle">
                <Image
                  src={item?.image || "/images/placeholders/avtar-placeholder.png"}
                  fill
                  sizes="36px"
                  alt={item?.name || "User"}
                  className="object-cover"
                />
              </div>
            </td>
            <td className="font-semibold text-ink">{item?.name || "--"}</td>
            <td>
              <Badge tone={item?.role === "admin" ? "brand-soft" : "neutral"}>
                {item?.role || "--"}
              </Badge>
            </td>
            <td>{item?.email || "--"}</td>
            <td className="tabular-nums">{formatShortDate(item?.createdAt)}</td>
            <td>
              <div className="flex items-center gap-2">
                <DeleteButton type="EDIT" onClick={() => handleEdit(item?._id)} />
                <DeleteButton type="DELETE" onClick={() => handleDelete(item?._id)} />
              </div>
            </td>
          </tr>
        ))}
      </Table>

      <Offcanvas
        show={show}
        handleClose={hideCanvas}
        title={editId ? "Update User" : "Create User"}
      >
        <AddUser id={editId} handleClose={hideCanvas} callback={fetchData} />
      </Offcanvas>
    </>
  );
}
