"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit2, Search, Trash2, X } from "lucide-react";
import Table from "@/components/dashboard/table/Table";
import ConfirmModal from "@/components/ui/ConfirmModal";
import {
  adminGetFaqs,
  createFaq,
  deleteFaq,
  updateFaq,
} from "@/utils/services/faq.services";

const HEADER = [
  { title: "Order", minWidth: "70px" },
  { title: "Question", minWidth: "280px" },
  { title: "Category", minWidth: "140px" },
  { title: "Status", minWidth: "110px" },
  { title: "Actions", minWidth: "110px" },
];

const EMPTY_FORM = {
  question: "",
  answer: "",
  category: "General",
  displayOrder: 0,
  status: "published",
};

const LIMIT = 10;

export default function AdminFaqsPage() {
  const [faqs, setFaqs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: LIMIT, total: 0, pages: 1 });
  const [filters, setFilters] = useState({ search: "", status: "" });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadFaqs = useCallback(
    async (pageNum = 1, activeFilters = filters) => {
      setLoading(true);
      try {
        const params = { page: pageNum, limit: LIMIT };
        if (activeFilters.search) params.search = activeFilters.search;
        if (activeFilters.status) params.status = activeFilters.status;
        const res = await adminGetFaqs(params);
        setFaqs(res?.data || []);
        if (res?.pagination) setPagination(res.pagination);
      } catch {
        setError("Failed to load FAQs.");
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  useEffect(() => {
    loadFaqs(1, filters);
  }, [loadFaqs, filters]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (faq) => {
    setEditingId(faq._id);
    setForm({
      question: faq.question || "",
      answer: faq.answer || "",
      category: faq.category || "General",
      displayOrder: faq.displayOrder ?? 0,
      status: faq.status || "published",
    });
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.question.trim().length < 5 || form.answer.trim().length < 5) {
      setError("Question and answer must each be at least 5 characters.");
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateFaq(editingId, form);
        setSuccess("FAQ updated successfully.");
      } else {
        await createFaq(form);
        setSuccess("FAQ created successfully.");
      }
      setModalOpen(false);
      await loadFaqs(pagination.page, filters);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to save FAQ.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id) => {
    setDeleteTargetId(id);
  };

  const confirmDelete = async () => {
    if (!deleteTargetId) return;
    setDeleting(true);
    try {
      await deleteFaq(deleteTargetId);
      setDeleteTargetId(null);
      await loadFaqs(pagination.page, filters);
      setSuccess("FAQ deleted.");
      setTimeout(() => setSuccess(""), 3000);
    } catch {
      setError("Failed to delete FAQ.");
    } finally {
      setDeleting(false);
    }
  };

  const filterBar = (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative flex-1 min-w-[200px] max-w-xs">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
        <input
          type="search"
          value={filters.search}
          onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
          placeholder="Search question or answer..."
          className="h-9 w-full rounded-lg border border-rule bg-paper pl-8 pr-3 text-xs text-ink focus:border-brand focus:outline-none"
        />
      </div>
      <select
        value={filters.status}
        onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}
        className="h-9 rounded-lg border border-rule bg-paper px-3 text-xs text-ink focus:border-brand focus:outline-none"
      >
        <option value="">All Statuses</option>
        <option value="published">Published</option>
        <option value="draft">Draft</option>
      </select>
    </div>
  );

  return (
    <div className="space-y-4">
      {success && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          {success}
        </div>
      )}

      {error && !modalOpen && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 text-sm text-red-800">
          {error}
        </div>
      )}

      <Table
        title="FAQ Management"
        subtitle="Create, categorize, order, and publish Frequently Asked Questions"
        loading={loading}
        filters={filterBar}
        pagination={pagination}
        onPageChange={(nextPage) => loadFaqs(nextPage, filters)}
        header={HEADER}
        columns={HEADER.length}
        noDataFound={!loading && faqs.length === 0}
        addButton={{
          text: "Add New FAQ",
          onClick: openCreateModal,
          type: "button",
        }}
      >
        {faqs.map((faq) => (
          <tr key={faq._id} className="hover:bg-paper/70">
            <td className="font-mono text-xs">{faq.displayOrder ?? 0}</td>
            <td className="font-medium max-w-md">
              <div className="line-clamp-1 text-ink">{faq.question}</div>
              <div className="text-xs text-ink-muted line-clamp-1 mt-0.5">{faq.answer}</div>
            </td>
            <td className="text-xs">{faq.category}</td>
            <td>
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase ${
                  faq.status === "published"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-zinc-200 text-zinc-700"
                }`}
              >
                {faq.status}
              </span>
            </td>
            <td>
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEditModal(faq)}
                  aria-label="Edit FAQ"
                  className="p-1.5 rounded-lg hover:bg-paper-subtle text-ink-secondary"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(faq._id)}
                  aria-label="Delete FAQ"
                  className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </Table>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-lg rounded-2xl border border-rule bg-paper-card p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-rule pb-3 mb-4">
              <h2 className="font-serif text-xl font-bold">
                {editingId ? "Edit FAQ" : "Add New FAQ"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg hover:bg-paper-subtle"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Question *</label>
                <input
                  type="text"
                  required
                  value={form.question}
                  onChange={(e) => setForm({ ...form, question: e.target.value })}
                  placeholder="Enter question..."
                  className="w-full px-3.5 py-2 rounded-lg border border-rule bg-paper text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Answer *</label>
                <textarea
                  rows={4}
                  required
                  value={form.answer}
                  onChange={(e) => setForm({ ...form, answer: e.target.value })}
                  placeholder="Enter clear, helpful answer..."
                  className="w-full px-3.5 py-2 rounded-lg border border-rule bg-paper text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <input
                    type="text"
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-rule bg-paper text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Display Order</label>
                  <input
                    type="number"
                    min={0}
                    value={form.displayOrder}
                    onChange={(e) =>
                      setForm({ ...form, displayOrder: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-rule bg-paper text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-rule bg-paper text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-rule text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold disabled:opacity-60"
                >
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create FAQ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title="Delete FAQ"
        message="Are you sure you want to delete this FAQ permanently?"
        confirmLabel="Delete FAQ"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
