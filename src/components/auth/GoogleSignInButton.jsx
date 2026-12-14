"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { googleLogin, getRoleRedirectPath } from "@/utils/services/auth.services";

export default function GoogleSignInButton({ onSuccess, onError, label = "Continue with Google" }) {
  const router = useRouter();
  const btnRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [sdkReady, setSdkReady] = useState(false);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;

    const initGoogle = () => {
      if (!window.google?.accounts?.id || !btnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          if (!response?.credential) return;
          setLoading(true);
          try {
            const data = await googleLogin(response.credential);
            if (onSuccess) {
              onSuccess(data);
            } else {
              router.push(getRoleRedirectPath(data?.user?.role));
            }
          } catch (err) {
            const msg =
              err?.response?.data?.message || "Google sign-in failed. Please try again.";
            onError?.(msg);
          } finally {
            setLoading(false);
          }
        },
      });
      window.google.accounts.id.renderButton(btnRef.current, {
        theme: "outline",
        size: "large",
        width: "360",
        text: "continue_with",
      });
      setSdkReady(true);
    };

    if (window.google?.accounts?.id) {
      initGoogle();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initGoogle;
    document.head.appendChild(script);
  }, [clientId, onError, onSuccess, router]);

  if (!clientId) {
    return (
      <button
        type="button"
        onClick={() =>
          onError?.(
            "Google OAuth requires NEXT_PUBLIC_GOOGLE_CLIENT_ID to be configured in environment variables."
          )
        }
        className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] hover:bg-[var(--color-paper-subtle)] text-sm font-medium transition-colors"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        {label}
      </button>
    );
  }

  return (
    <div className="w-full">
      <div ref={btnRef} className="w-full flex justify-center min-h-[42px]" />
      {(!sdkReady || loading) && (
        <p className="text-xs text-center text-[var(--color-ink-muted)] mt-1">
          {loading ? "Signing in with Google..." : "Loading Google Sign-In..."}
        </p>
      )}
    </div>
  );
}
