"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Pencil, Trash2, Search, Database } from "lucide-react";
import Pagination from "@/components/admin/Pagination";
import { AdminTableSkeleton } from "@/components/admin/AdminSkeleton";
import { fetchAdminJson, getAdminCache, invalidateAdminCache } from "@/lib/adminCache";

interface Skill {
  _id: string;
  name: string;
  slug?: string;
  color?: string;
  iconName?: string;
  image?: string;
  createdAt: string;
}

const PAGE_SIZE = 10;

export default function SkillsListPage() {
  const initialUrl = `/api/skills?page=1&limit=${PAGE_SIZE}&search=`;
  const initialCached = getAdminCache<{ skills?: Skill[]; total?: number }>(initialUrl);

  const [skills, setSkills] = useState<Skill[]>(() => initialCached?.skills || []);
  const [total, setTotal] = useState(() => initialCached?.total || 0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(() => !initialCached);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchSkills = async (p: number, s: string) => {
    const url = `/api/skills?page=${p}&limit=${PAGE_SIZE}&search=${encodeURIComponent(s)}`;
    const cached = getAdminCache<{ skills?: Skill[]; total?: number }>(url);
    if (cached) {
      setSkills(cached.skills || []);
      setTotal(cached.total || 0);
      setLoading(false);
    } else {
      setLoading(true);
    }
    try {
      const data = await fetchAdminJson<{ skills?: Skill[]; total?: number }>(url);
      setSkills(data.skills || []);
      setTotal(data.total || 0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills(page, search);
  }, [page, search]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(inputValue);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete skill "${name}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/skills/${id}`, { method: "DELETE" });
      if (res.ok) {
        invalidateAdminCache("/api/skills");
        invalidateAdminCache("/api/admin/stats");
        fetchSkills(page, search);
      } else {
        alert("Failed to delete skill.");
      }
    } finally {
      setDeleting(null);
    }
  };

  const getIcon = (skill: Skill) => {
    if (skill.image) return <Image src={skill.image} alt={skill.name} width={28} height={28} unoptimized className="h-7 w-7 object-contain" />;
    if (skill.slug && skill.color) return <Image src={`https://cdn.simpleicons.org/${skill.slug}/${skill.color}`} alt={skill.name} width={28} height={28} unoptimized className="h-7 w-7 object-contain" />;
    return <Database className="h-5 w-5 text-slate-500" />;
  };

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <p className="text-xs text-indigo-400 font-bold uppercase tracking-widest mb-1">Master Table</p>
          <h1 className="text-2xl font-black text-white">Skills</h1>
          <p className="text-slate-500 text-xs mt-1">{total} total records</p>
        </div>
        <Link
          href="/admin/skills/create"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-sm rounded-xl transition-colors shadow-lg shadow-indigo-500/20 w-fit"
        >
          <Plus className="h-4 w-4" /> Add Skill
        </Link>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex flex-wrap gap-2 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Search by skill name…"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/5 text-white text-sm focus:outline-none focus:border-indigo-500/40 placeholder-slate-600"
          />
        </div>
        <button type="submit" className="px-4 py-2.5 rounded-xl bg-slate-800 border border-white/5 text-slate-300 hover:text-white text-sm font-semibold transition-colors">
          Search
        </button>
        {search && (
          <button type="button" onClick={() => { setSearch(""); setInputValue(""); setPage(1); }} className="px-4 py-2.5 rounded-xl bg-slate-800 border border-white/5 text-slate-400 hover:text-white text-sm font-semibold transition-colors">
            Clear
          </button>
        )}
      </form>

      {/* Table */}
      <div className="bg-slate-900/60 border border-white/5 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-[640px]">
            {/* Table Header */}
            <div className="grid grid-cols-[3rem_1fr_1fr_1fr_7rem] gap-4 px-5 py-3 bg-slate-900/80 border-b border-white/5">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Icon</span>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Name</span>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Slug (CDN)</span>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Color</span>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Actions</span>
        </div>

        {loading ? (
          <AdminTableSkeleton rows={6} cols={4} />
        ) : skills.length === 0 ? (
          <div className="p-12 text-center">
            <Database className="h-8 w-8 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">No skills found. <Link href="/admin/skills/create" className="text-indigo-400 hover:underline">Add one →</Link></p>
          </div>
        ) : (
          skills.map((skill) => (
            <div
              key={skill._id}
              className="grid grid-cols-[3rem_1fr_1fr_1fr_7rem] gap-4 px-5 py-4 border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors items-center"
            >
              {/* Icon */}
              <div className="w-10 h-10 rounded-lg bg-slate-800 border border-white/5 flex items-center justify-center">
                {getIcon(skill)}
              </div>

              {/* Name */}
              <div>
                <p className="text-sm font-semibold text-white">{skill.name}</p>
                {skill.iconName && <p className="text-[10px] text-slate-500 mt-0.5">icon: {skill.iconName}</p>}
              </div>

              {/* Slug */}
              <p className="text-xs text-slate-400 font-mono">{skill.slug || "—"}</p>

              {/* Color */}
              <div className="flex items-center gap-2">
                {skill.color && (
                  <div className="w-4 h-4 rounded-full border border-white/10" style={{ backgroundColor: `#${skill.color}` }} />
                )}
                <span className="text-xs text-slate-400 font-mono">{skill.color ? `#${skill.color}` : "—"}</span>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 justify-end">
                <Link
                  href={`/admin/skills/${skill._id}/edit`}
                  className="p-2 rounded-lg bg-slate-800 border border-white/5 text-slate-400 hover:text-indigo-300 hover:border-indigo-500/20 transition-colors"
                  title="Edit"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Link>
                <button
                  onClick={() => handleDelete(skill._id, skill.name)}
                  disabled={deleting === skill._id}
                  className="p-2 rounded-lg bg-slate-800 border border-white/5 text-slate-400 hover:text-red-400 hover:border-red-500/20 transition-colors disabled:opacity-40 cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
          </div>
        </div>
      </div>

      <Pagination page={page} pages={Math.ceil(total / PAGE_SIZE)} total={total} limit={PAGE_SIZE} onPageChange={setPage} />
    </div>
  );
}
