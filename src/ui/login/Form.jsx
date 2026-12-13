"use client";
import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { saveToken, saveUser } from "@/utils/helper/localStorage";
import { getLogin } from "@/utils/services/login.services";
import Button from "@/components/ui/Button";
import logo from "@/assets/images/full-logo.svg";

export default function LoginForm() {
  const [data, setData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleChange = (e) => {
    setData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setGeneralError("");

    const formData = new FormData();
    formData.append("email", data.email);
    formData.append("password", data.password);

    try {
      const resp = await getLogin(formData);
      saveToken(resp?.data?.token);
      saveUser(resp?.data?.user);
      router.push("/dashboard");
    } catch (err) {
      const apiErrors = err?.response?.data?.errors || err?.errors || {};
      setErrors({
        email: apiErrors?.email,
        password: apiErrors?.password,
      });
      if (!apiErrors?.email && !apiErrors?.password) {
        setGeneralError(
          err?.response?.data?.message || "Invalid email or password. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-paper px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted transition-colors hover:text-brand"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Website
          </Link>
        </div>

        <div className="rounded-2xl border border-rule bg-paper-card p-8 shadow-editorial-md">
          <div className="mb-8 text-center">
            <Link href="/" className="inline-block">
              <Image src={logo} alt="जालना लोकज्योत" className="mx-auto h-11 w-auto" />
            </Link>
            <h1 className="mt-5 font-serif text-2xl font-bold text-ink">
              Editorial CMS Login
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Sign in to manage news, articles, and categories
            </p>
          </div>

          {generalError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{generalError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-sm font-semibold text-ink"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="editor@jalnalokjyot.com"
                  value={data.email}
                  onChange={handleChange}
                  className="h-11 w-full rounded-lg border border-rule bg-paper pl-10 pr-3.5 text-sm text-ink placeholder:text-ink-faint focus:border-brand focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-brand/15"
                />
              </div>
              {errors?.email && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-sm font-semibold text-ink"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={data.password}
                  onChange={handleChange}
                  className="h-11 w-full rounded-lg border border-rule bg-paper pl-10 pr-11 text-sm text-ink placeholder:text-ink-faint focus:border-brand focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-brand/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-paper-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors?.password && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.password}
                </p>
              )}
            </div>

            <Button type="submit" size="lg" loading={loading} className="w-full">
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
