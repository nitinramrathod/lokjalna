"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { getToken, getUser } from "./helper/localStorage";
import { fetchCurrentUser } from "./services/auth.services";

const STAFF_ROLES = ["admin", "editor", "writer", "publisher"];

export function Auth({ children }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let mounted = true;

    const verify = async () => {
      const token = getToken();
      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const rawUser = getUser();
        const cachedUser = rawUser ? JSON.parse(rawUser) : null;
        if (cachedUser?.role && !STAFF_ROLES.includes(cachedUser.role)) {
          router.replace("/profile");
          return;
        }

        const freshUser = await fetchCurrentUser();
        if (!mounted) return;
        if (!freshUser || !STAFF_ROLES.includes(freshUser.role)) {
          router.replace("/profile");
          return;
        }
        setAuthorized(true);
      } catch {
        // Fallback to cached role if offline/transient error, else redirect
        const rawUser = getUser();
        const cachedUser = rawUser ? JSON.parse(rawUser) : null;
        if (cachedUser?.role && STAFF_ROLES.includes(cachedUser.role)) {
          if (mounted) setAuthorized(true);
        } else {
          router.replace("/login");
        }
      }
    };

    verify();
    return () => {
      mounted = false;
    };
  }, [router]);

  if (!authorized) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-paper px-4">
        <div className="w-full max-w-sm rounded-2xl border border-rule bg-paper-card p-8 text-center shadow-editorial">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-serif text-lg font-bold text-ink">
            Verifying Editorial Access
          </h2>
          <p className="mt-1.5 text-xs text-ink-muted">
            Checking your permissions for the Jalna Lokjyot CMS...
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-rule bg-paper px-3.5 py-1.5 text-xs font-medium text-ink-secondary">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-brand" aria-hidden="true" />
            Please wait
          </div>
        </div>
      </div>
    );
  }

  return children;
}

export default Auth;
