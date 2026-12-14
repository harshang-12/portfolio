"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Database, Layers, Briefcase, FolderKanban,
  MapPin, MessageSquare, User, LogOut, ChevronRight, Code2, Menu, X
} from "lucide-react";
import { invalidateAdminCache } from "@/lib/adminCache";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/skills", label: "Skills Master", icon: Database },
  { href: "/admin/categories", label: "Skill Categories", icon: Layers },
  { href: "/admin/experience", label: "Experience", icon: Briefcase },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/roadmap", label: "Roadmap", icon: MapPin },
  { href: "/admin/queries", label: "Inquiries", icon: MessageSquare },
  { href: "/admin/personal", label: "Personal Info", icon: User },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Clear optimistic pending indicator as soon as route commits
  useEffect(() => {
    setPendingHref(null);
    setMobileOpen(false);
  }, [pathname]);

  // Warm up sidebar routes in the background during idle time
  useEffect(() => {
    const timer = setTimeout(() => {
      navItems.forEach((item) => {
        if (item.href !== pathname) {
          router.prefetch(item.href);
        }
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [pathname, router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    invalidateAdminCache();
    router.push("/admin/login");
    router.refresh();
  };

  const matchesPath = (targetPath: string, item: typeof navItems[0]) => {
    if (item.exact) return targetPath === item.href;
    return targetPath.startsWith(item.href);
  };

  const isActive = (item: typeof navItems[0]) => {
    if (pendingHref) return matchesPath(pendingHref, item);
    return matchesPath(pathname, item);
  };

  return (
    <>
      {/* Top progress bar during route transitions */}
      {pendingHref && (
        <div className="fixed top-0 left-0 right-0 z-50 h-0.5 bg-indigo-500/20 overflow-hidden pointer-events-none">
          <div className="h-full w-1/2 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-400 animate-[pulse_0.8s_ease-in-out_infinite] rounded-full" />
        </div>
      )}

      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-white/5 sticky top-0 z-40">
        <Link href="/admin" className="flex items-center gap-2.5">
          <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 p-1.5 rounded-lg">
            <Code2 className="h-4 w-4 text-white" />
          </div>
          <span className="text-xs font-black text-white tracking-wide">ADMIN PANEL</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="p-2 rounded-lg bg-slate-900 border border-white/5 text-slate-300"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`w-64 shrink-0 bg-slate-950 border-r border-white/5 flex flex-col h-screen sticky top-0 z-50 transition-transform duration-200 ${
          mobileOpen ? "fixed left-0 top-0 translate-x-0" : "hidden md:flex"
        }`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-white/5">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 p-2 rounded-xl shadow-lg shadow-indigo-500/20">
              <Code2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-black text-white tracking-wide">ADMIN PANEL</p>
              <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">Portfolio CMS</p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            const isPending = pendingHref === item.href && pathname !== item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch
                onMouseEnter={() => router.prefetch(item.href)}
                onClick={() => {
                  if (item.href !== pathname) {
                    setPendingHref(item.href);
                  }
                }}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 group ${
                  active
                    ? "bg-indigo-500/15 text-indigo-300 border border-indigo-500/20"
                    : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`h-4 w-4 transition-colors ${active ? "text-indigo-400" : "text-slate-500 group-hover:text-slate-300"}`} />
                  {item.label}
                </span>
                {isPending ? (
                  <span className="w-3.5 h-3.5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                ) : active ? (
                  <ChevronRight className="h-3 w-3 text-indigo-400" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-white/5 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-white/5 border border-transparent transition-all"
          >
            View Portfolio →
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-red-400 hover:bg-red-950/20 border border-transparent hover:border-red-500/10 transition-all cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
