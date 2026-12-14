"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<"checking" | "authenticated" | "unauthenticated">("checking");
  const router = useRouter();
  const pathname = usePathname();

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage) {
      setAuthState("unauthenticated");
      return;
    }

    // Already verified in this session — avoid blocking/re-fetching on every route click
    if (authState === "authenticated") {
      return;
    }

    let cancelled = false;
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data.authenticated) {
          setAuthState("authenticated");
        } else {
          setAuthState("unauthenticated");
          router.replace("/admin/login");
        }
      })
      .catch(() => {
        if (cancelled) return;
        setAuthState("unauthenticated");
        router.replace("/admin/login");
      });

    return () => {
      cancelled = true;
    };
  }, [isLoginPage, authState, router]);

  // Login page renders without layout/sidebar
  if (isLoginPage) {
    return <>{children}</>;
  }

  if (authState === "checking") {
    return (
      <div className="min-h-screen bg-[#0a0a0f] text-white flex">
        <div className="hidden md:block w-64 shrink-0 bg-slate-950 border-r border-white/5 animate-pulse p-6 space-y-6">
          <div className="h-10 rounded-xl bg-slate-900" />
          <div className="space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-9 rounded-xl bg-slate-900/80" />
            ))}
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-7 h-7 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Loading Admin…</p>
          </div>
        </div>
      </div>
    );
  }

  if (authState === "unauthenticated") {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white flex flex-col md:flex-row">
      <AdminSidebar />
      <main className="flex-1 min-w-0 overflow-auto">
        {children}
      </main>
    </div>
  );
}
