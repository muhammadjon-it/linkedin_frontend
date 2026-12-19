"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useCurrentUser, useLogout } from "@/hooks/useAuth";
import { useAuthStore } from "@/store/authStore";
import Header from "./Header";

export default function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isReady = useAuthStore((state) => state.isReady);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const restoreSession = useAuthStore((state) => state.restoreSession);
  const setUser = useAuthStore((state) => state.setUser);
  const logout = useLogout();
  const { data, isError, isFetching, refetch } = useCurrentUser();
  const isAuthPage = pathname === "/login" || pathname === "/register";

  // Session
  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    if (token && data) {
      setUser(data);
    }
  }, [data, setUser, token]);

  // Redirect
  useEffect(() => {
    if (!isReady) {
      return;
    }

    if (!token && !isAuthPage && pathname !== "/") {
      router.replace("/login");
    } else if (token && user && isAuthPage) {
      router.replace("/feed");
    }
  }, [isAuthPage, isReady, pathname, router, token, user]);

  if (isAuthPage && (!token || (isError && !user))) {
    return children;
  }

  if (token && !user && isError) {
    return (
      <main className="grid min-h-dvh place-items-center p-6">
        <section className="w-full max-w-sm rounded-2xl border bg-card p-6">
          <h1 className="text-lg font-semibold">Session check failed</h1>
          <p className="mt-2 text-sm text-muted-foreground" role="alert">
            We couldn’t check your session. Try again or sign out.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button disabled={isFetching} onClick={() => void refetch()}>
              Try again
            </Button>
            <Button variant="outline" onClick={logout}>Sign out</Button>
          </div>
        </section>
      </main>
    );
  }

  if (pathname === "/") {
    return children;
  }

  // Loading
  if (!isReady || !token || !user || isAuthPage) {
    return (
      <main className="grid min-h-dvh place-items-center p-6">
        <p role="status" className="text-sm font-medium text-muted-foreground">
          Checking your session…
        </p>
      </main>
    );
  }

  return (
    <>
      <a href="#main-content" className="sr-only rounded-lg bg-card p-3 text-primary focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50">
        Skip to content
      </a>
      <Header />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        {children}
      </main>
    </>
  );
}
