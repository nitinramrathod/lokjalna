"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import { getRoleRedirectPath, sendOtp, verifyOtp } from "@/utils/services/auth.services";

export default function OtpLoginPage() {
  const router = useRouter();
  const [step, setStep] = useState("request"); // request | verify
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await sendOtp(email, "login");
      setStep("verify");
      setCooldown(60);
      setInfo(
        res.devOtp
          ? `Verification code sent (Dev mode OTP: ${res.devOtp})`
          : "A 6-digit verification code has been sent to your email."
      );
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await verifyOtp({ email, otp: otp.trim(), purpose: "login", name });
      router.push(getRoleRedirectPath(data?.user?.role));
    } catch (err) {
      setError(err?.response?.data?.message || "Invalid or expired OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={step === "request" ? "Sign in with Email OTP" : "Enter verification code"}
      subtitle={
        step === "request"
          ? "We'll email you a 6-digit one-time code for passwordless sign-in."
          : `We sent a 6-digit code to ${email}. It expires in 10 minutes.`
      }
      footer={
        <span>
          Prefer password?{" "}
          <Link href="/login" className="text-brand font-semibold hover:underline">
            Back to Sign In
          </Link>
        </span>
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-300 bg-red-50 dark:bg-red-950/40 dark:border-red-800 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {info && (
        <div className="mb-4 rounded-lg border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-800 px-3.5 py-2.5 text-sm text-emerald-700 dark:text-emerald-300 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{info}</span>
        </div>
      )}

      {step === "request" ? (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1.5">
              Email address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] text-sm focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand"
            />
          </div>

          <div>
            <label htmlFor="name" className="block text-sm font-medium mb-1.5">
              Name <span className="text-xs text-[var(--color-ink-muted)]">(if new reader)</span>
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Optional for existing accounts"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] text-sm focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-brand hover:bg-brand-hover text-white font-semibold text-sm transition-colors disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? "Sending code..." : "Send Verification Code"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div>
            <label htmlFor="otp" className="block text-sm font-medium mb-1.5">
              6-digit verification code
            </label>
            <input
              id="otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              className="w-full px-3.5 py-3 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] text-center text-xl tracking-[0.4em] font-mono focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand"
            />
          </div>

          <button
            type="submit"
            disabled={loading || otp.length !== 6}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-brand hover:bg-brand-hover text-white font-semibold text-sm transition-colors disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? "Verifying..." : "Verify & Sign In"}
          </button>

          <div className="flex items-center justify-between text-xs pt-2">
            <button
              type="button"
              onClick={() => {
                setStep("request");
                setOtp("");
                setError("");
              }}
              className="text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] underline"
            >
              Change email
            </button>
            <button
              type="button"
              disabled={cooldown > 0 || loading}
              onClick={() => handleSendOtp()}
              className="inline-flex items-center gap-1.5 text-brand font-medium disabled:opacity-50"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
            </button>
          </div>
        </form>
      )}
    </AuthShell>
  );
}
