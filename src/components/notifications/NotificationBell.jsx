"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, CheckCircle2, FileText, Megaphone, X } from "lucide-react";
import {
  fetchInAppNotifications,
  markAllInAppNotificationsRead,
  markInAppNotificationRead,
} from "@/utils/services/inAppNotification.services";
import { getToken } from "@/utils/helper/localStorage";
import { formatDateToReadable } from "@/utils/helper/dateFormater";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [hasToken, setHasToken] = useState(false);
  const boxRef = useRef(null);

  const loadNotifications = useCallback(async () => {
    if (!getToken()) return;
    try {
      const res = await fetchInAppNotifications(20);
      setItems(res?.data || []);
      setUnreadCount(Number(res?.unreadCount || 0));
    } catch {
      // ignore transient errors
    }
  }, []);

  useEffect(() => {
    const token = getToken();
    setHasToken(Boolean(token));
    if (!token) return;
    loadNotifications();
    const timer = setInterval(loadNotifications, 45000);
    return () => clearInterval(timer);
  }, [loadNotifications]);

  useEffect(() => {
    const onOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  if (!hasToken) return null;

  const handleMarkRead = async (item) => {
    if (!item.isRead) {
      setItems((prev) =>
        prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      await markInAppNotificationRead(item._id).catch(() => {});
    }
    setOpen(false);
  };

  const handleMarkAll = async () => {
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    await markAllInAppNotificationsRead().catch(() => {});
  };

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((p) => !p);
          if (!open) loadNotifications();
        }}
        aria-label="Notifications"
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-rule bg-paper-subtle text-ink-secondary transition-colors hover:border-brand hover:text-brand"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-rule bg-paper-card shadow-editorial-lg sm:w-96">
          <div className="flex items-center justify-between border-b border-rule px-4 py-3">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-brand" />
              <span className="text-xs font-bold uppercase tracking-wider text-ink">
                Notifications
              </span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-bold text-brand">
                  {unreadCount} new
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAll}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline"
                >
                  <CheckCheck className="h-3.5 w-3.5" /> Mark all
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded p-0.5 text-ink-muted hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="max-h-96 divide-y divide-rule/70 overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-4 py-10 text-center text-xs text-ink-muted">
                No notifications yet.
              </p>
            ) : (
              items.map((item) => {
                const Icon =
                  item.type === "article_approved"
                    ? CheckCircle2
                    : item.type === "citizen_submission"
                    ? Megaphone
                    : FileText;
                const inner = (
                  <div
                    className={`flex gap-3 px-4 py-3 transition-colors hover:bg-paper-subtle/60 ${
                      !item.isRead ? "bg-brand/[0.04]" : ""
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        item.type === "article_approved"
                          ? "bg-emerald-500/15 text-emerald-600"
                          : "bg-brand/10 text-brand"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-ink">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-snug text-ink-secondary">
                        {item.message}
                      </p>
                      <p className="mt-1 text-[10px] text-ink-muted">
                        {formatDateToReadable(item.createdAt)}
                      </p>
                    </div>
                    {!item.isRead && (
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand" />
                    )}
                  </div>
                );

                return item.link ? (
                  <Link
                    key={item._id}
                    href={item.link}
                    onClick={() => handleMarkRead(item)}
                    className="block"
                  >
                    {inner}
                  </Link>
                ) : (
                  <div
                    key={item._id}
                    onClick={() => handleMarkRead(item)}
                    className="cursor-pointer"
                  >
                    {inner}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
