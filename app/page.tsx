"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthStore } from "@/store/authStore";

export default function Home() {
  const router = useRouter();
  const isReady = useAuthStore((state) => state.isReady);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  // Redirect
  useEffect(() => {
    if (isReady && !token) {
      router.replace("/login");
    } else if (isReady && user) {
      router.replace("/feed");
    }
  }, [isReady, router, token, user]);

  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <p role="status" className="text-sm font-medium text-muted-foreground">
        Checking your session…
      </p>
    </main>
  );
}
