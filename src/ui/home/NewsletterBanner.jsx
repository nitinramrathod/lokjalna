"use client";

import React, { useState } from "react";
import { Bell, CheckCircle2, Mail } from "lucide-react";
import Container from "@/components/ui/Container";
import { subscribeNewsletter } from "@/utils/services/push.services";
import { usePushNotifications } from "@/utils/hooks/usePushNotifications";

export default function NewsletterBanner() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });
  const push = usePushNotifications();

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });
    setLoading(true);
    try {
      const res = await subscribeNewsletter(email);
      setStatus({ type: "success", message: res.message || "Subscribed successfully!" });
      setEmail("");
    } catch (err) {
      setStatus({
        type: "error",
        message: err?.response?.data?.message || "Could not subscribe. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-12 bg-paper-subtle border-t border-rule">
      <Container>
        <div className="rounded-2xl border border-rule bg-paper-card p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <span className="text-xs font-bold uppercase tracking-widest text-brand">
              Stay Informed
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
              Daily Morning Brief &amp; Instant Alerts
            </h2>
            <p className="text-sm text-ink-muted mt-2">
              Get top regional stories, verified reports, and breaking alerts delivered to your
              inbox or browser.
            </p>
            {push.supported && !push.subscribed && (
              <button
                type="button"
                disabled={push.loading}
                onClick={() => push.enablePush()}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-brand text-brand hover:bg-brand hover:text-white text-xs font-semibold transition-colors"
              >
                <Bell className="w-3.5 h-3.5" />
                {push.loading ? "Enabling..." : "Enable Browser Breaking Alerts"}
              </button>
            )}
            {push.subscribed && (
              <p className="mt-3 text-xs text-emerald-600 font-medium inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Browser push alerts are active
              </p>
            )}
          </div>

          <div className="lg:col-span-6">
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Newsletter email address"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-rule bg-paper text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover text-white font-semibold text-sm transition-colors disabled:opacity-60 shrink-0"
              >
                {loading ? "Subscribing..." : "Subscribe"}
              </button>
            </form>
            {status.message && (
              <p
                className={`mt-2.5 text-xs font-medium ${
                  status.type === "success" ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {status.message}
              </p>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
