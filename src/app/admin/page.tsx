"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Database, Layers, Briefcase, FolderKanban, MapPin, MessageSquare, ArrowRight, TrendingUp } from "lucide-react";
import { fetchAdminJson, getAdminCache } from "@/lib/adminCache";

interface Stats {
  skills: number;
  categories: number;
  experience: number;
  projects: number;
  roadmap: number;
  queries: number;
}

const sections = [
  { key: "skills", label: "Skills Master", href: "/admin/skills", icon: Database, color: "from-indigo-500 to-blue-600", desc: "Manage technology stack entries" },
  { key: "categories", label: "Skill Categories", href: "/admin/categories", icon: Layers, color: "from-purple-500 to-indigo-600", desc: "Group skills into categories" },
  { key: "experience", label: "Experience", href: "/admin/experience", icon: Briefcase, color: "from-emerald-500 to-teal-600", desc: "Work history & timeline" },
  { key: "projects", label: "Projects", href: "/admin/projects", icon: FolderKanban, color: "from-orange-500 to-red-600", desc: "Showcase portfolio projects" },
  { key: "roadmap", label: "Roadmap", href: "/admin/roadmap", icon: MapPin, color: "from-pink-500 to-rose-600", desc: "Career learning milestones" },
  { key: "queries", label: "Inquiries", href: "/admin/queries", icon: MessageSquare, color: "from-sky-500 to-cyan-600", desc: "Contact form messages" },
];

const STATS_URL = "/api/admin/stats";

export default function AdminDashboard() {
  const [stats, setStats] = useState<Partial<Stats>>(() => getAdminCache<Stats>(STATS_URL) || {});
  const [loading, setLoading] = useState(() => !getAdminCache<Stats>(STATS_URL));

  useEffect(() => {
    fetchAdminJson<Stats>(STATS_URL)
      .then((data) => setStats(data))
      .catch((err) => console.error("Failed to load stats:", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8 sm:mb-10">
        <p className="text-xs text-indigo-400 font-bold uppercase tracking-widest mb-1">Portfolio CMS</p>
        <h1 className="text-2xl sm:text-3xl font-black text-white">Dashboard</h1>
        <p className="text-slate-400 text-sm mt-2">Manage your portfolio content from one place.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8 sm:mb-10">
        {sections.map((section) => {
          const Icon = section.icon;
          const count = stats[section.key as keyof Stats];
          return (
            <div key={section.key}>
              <Link href={section.href} className="block p-5 bg-slate-900/60 border border-white/5 rounded-2xl hover:border-indigo-500/20 hover:bg-slate-900/80 transition-all group">
                <div className={`inline-flex p-2.5 rounded-xl bg-gradient-to-br ${section.color} mb-4 shadow-lg`}>
                  <Icon className="h-4.5 w-4.5 text-white" />
                </div>
                <p className="text-2xl font-black text-white mb-0.5">
                  {loading ? <span className="inline-block w-6 h-5 bg-slate-700 rounded animate-pulse" /> : count ?? 0}
                </p>
                <p className="text-xs text-slate-400 font-semibold">{section.label}</p>
                <p className="text-[10px] text-slate-600 mt-1">{section.desc}</p>
                <div className="flex items-center gap-1 mt-3 text-[10px] text-indigo-400 font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                  Manage <ArrowRight className="h-3 w-3" />
                </div>
              </Link>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-4 w-4 text-indigo-400" />
          <h2 className="text-sm font-black text-white uppercase tracking-wide">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Link href="/admin/skills/create" className="flex items-center justify-between px-4 py-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-sm font-semibold text-indigo-300 hover:bg-indigo-500/15 transition-all group">
            + Add New Skill <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
          <Link href="/admin/projects/create" className="flex items-center justify-between px-4 py-3 bg-orange-500/10 border border-orange-500/20 rounded-xl text-sm font-semibold text-orange-300 hover:bg-orange-500/15 transition-all group">
            + Add New Project <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
          <Link href="/admin/experience/create" className="flex items-center justify-between px-4 py-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-sm font-semibold text-emerald-300 hover:bg-emerald-500/15 transition-all group">
            + Add Experience <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
          <Link href="/admin/queries" className="flex items-center justify-between px-4 py-3 bg-sky-500/10 border border-sky-500/20 rounded-xl text-sm font-semibold text-sky-300 hover:bg-sky-500/15 transition-all group">
            View Inquiries <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
        </div>
      </div>
    </div>
  );
}
