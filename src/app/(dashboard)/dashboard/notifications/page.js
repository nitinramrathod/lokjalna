"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Bell, Loader2, Send } from "lucide-react";
import {
  adminGetPushLogs,
  adminSendPush,
} from "@/utils/services/push.services";

export default function AdminNotificationsPage() {
  const [form, setForm] = useState({
    title: "",
    body: "",
    url: "/",
    type: "announcement",
  });
  const [sending, setSending] = useState(false);
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 1 });
  const [activeSubscribers, setActiveSubscribers] = useState(0);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const loadLogs = useCallback(async (pageNum = 1) => {
    setLoadingLogs(true);
    try {
      const res = await adminGetPushLogs(pageNum);
      setLogs(res?.data || []);
      if (res?.pagination) setPagination(res.pagination);
      setActiveSubscribers(res?.activeSubscriptions || 0);
    } catch {
      // Ignore if unauthorized
    } finally {
      setLoadingLogs(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const handleSend = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });
    setSending(true);
    try {
      const res = await adminSendPush(form);
      const result = res?.data || {};
      setFeedback({
        type: "success",
        message: `Notification dispatched to ${result.targetCount ?? 0} subscribers (${
          result.successCount ?? 0
        } delivered).`,
      });
      setForm({ title: "", body: "", url: "/", type: "announcement" });
      await loadLogs();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err?.response?.data?.message || "Failed to dispatch notification.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Push Notification Controls
          </h1>
          <p className="text-sm text-ink-muted">
            Broadcast breaking news alerts and important announcements to subscribed readers.
          </p>
        </div>
        <div className="px-4 py-2 rounded-xl border border-rule bg-paper-card text-sm">
          Active Subscribers:{" "}
          <strong className="text-brand font-mono">{activeSubscribers}</strong>
        </div>
      </div>

      {feedback.message && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-300 bg-emerald-50 text-emerald-800"
              : "border-red-300 bg-red-50 text-red-800"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Dispatch Form */}
      <div className="rounded-2xl border border-rule bg-paper-card p-6">
        <h2 className="font-serif text-lg font-bold mb-4 flex items-center gap-2">
          <Bell className="w-4 h-4 text-brand" /> Send Broadcast Notification
        </h2>
        <form onSubmit={handleSend} className="space-y-4 max-w-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Notification Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-rule bg-paper text-sm"
              >
                <option value="announcement">Important Announcement</option>
                <option value="breaking">Breaking News Alert</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Target URL</label>
              <input
                type="text"
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="/news/latest/..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-rule bg-paper text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. BREAKING: Important civic update for Jalna"
              className="w-full px-3.5 py-2.5 rounded-lg border border-rule bg-paper text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Message Body *</label>
            <textarea
              rows={3}
              required
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              placeholder="Short summary shown in browser notification..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-rule bg-paper text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold disabled:opacity-60"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {sending ? "Dispatching..." : "Send Push Notification"}
          </button>
        </form>
      </div>

      {/* Delivery Logs */}
      <div className="rounded-2xl border border-rule bg-paper-card overflow-hidden">
        <div className="px-6 py-4 border-b border-rule">
          <h2 className="font-serif text-lg font-bold">Delivery Logs</h2>
        </div>
        {loadingLogs ? (
          <div className="p-8 text-center text-sm text-ink-muted">Loading logs...</div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-muted">
            No push notifications have been sent yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-paper-subtle border-b border-rule text-xs uppercase text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Targets</th>
                  <th className="px-4 py-3">Delivered</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Sent At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {logs.map((log) => (
                  <tr key={log._id}>
                    <td className="px-4 py-3 font-medium max-w-xs truncate">{log.title}</td>
                    <td className="px-4 py-3 uppercase text-xs font-semibold text-brand">
                      {log.type}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{log.targetCount}</td>
                    <td className="px-4 py-3 font-mono text-xs">{log.successCount}</td>
                    <td className="px-4 py-3 text-xs capitalize">{log.status}</td>
                    <td className="px-4 py-3 text-xs text-ink-muted">
                      {new Date(log.createdAt).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {pagination.total > 0 && (
          <div className="flex items-center justify-between border-t border-rule px-6 py-3 text-xs text-ink-muted">
            <span>
              Page {pagination.page} of {Math.max(1, pagination.pages)} ({pagination.total} logs)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => loadLogs(pagination.page - 1)}
                className="rounded-lg border border-rule px-3 py-1 font-medium disabled:opacity-45"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.pages}
                onClick={() => loadLogs(pagination.page + 1)}
                className="rounded-lg border border-rule px-3 py-1 font-medium disabled:opacity-45"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
