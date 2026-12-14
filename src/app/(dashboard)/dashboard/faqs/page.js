"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit2, Loader2, Plus, Trash2, X } from "lucide-react";
import {
  adminGetFaqs,
  createFaq,
  deleteFaq,
  updateFaq,
} from "@/utils/services/faq.services";

const EMPTY_FORM = {
  question: "",
  answer: "",
  category: "General",
  displayOrder: 0,
  status: "published",
};

export default function AdminFaqsPage() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadFaqs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminGetFaqs();
      setFaqs(res?.data || []);
    } catch {
      setError("Failed to load FAQs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFaqs();
  }, [loadFaqs]);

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
      await loadFaqs();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to save FAQ.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this FAQ permanently?")) return;
    try {
      await deleteFaq(id);
      setFaqs((prev) => prev.filter((item) => item._id !== id));
      setSuccess("FAQ deleted.");
      setTimeout(() => setSuccess(""), 3000);
    } catch {
      setError("Failed to delete FAQ.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">FAQ Management</h1>
          <p className="text-sm text-ink-muted">
            Create, categorize, order, and publish Frequently Asked Questions.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold self-start"
        >
          <Plus className="w-4 h-4" />
          Add New FAQ
        </button>
      </div>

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

      <div className="rounded-xl border border-rule bg-paper-card overflow-hidden">
        {loading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-sm text-ink-muted">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading FAQs...
          </div>
        ) : faqs.length === 0 ? (
          <div className="p-12 text-center text-sm text-ink-muted">
            No FAQs created yet. Click &ldquo;Add New FAQ&rdquo; to create your first entry.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-paper-subtle border-b border-rule text-xs uppercase text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Question</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {faqs.map((faq) => (
                  <tr key={faq._id} className="hover:bg-paper-subtle/50">
                    <td className="px-4 py-3 font-mono text-xs">{faq.displayOrder ?? 0}</td>
                    <td className="px-4 py-3 font-medium max-w-md">
                      <div className="line-clamp-1">{faq.question}</div>
                      <div className="text-xs text-ink-muted line-clamp-1 mt-0.5">
                        {faq.answer}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">{faq.category}</td>
                    <td className="px-4 py-3">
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
                    <td className="px-4 py-3 text-right">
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
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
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
    </div>
  );
}
