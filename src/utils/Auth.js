"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-paper)] text-[var(--color-ink-muted)] text-sm">
        Verifying editorial access...
      </div>
    );
  }

  return children;
}

export default Auth;
