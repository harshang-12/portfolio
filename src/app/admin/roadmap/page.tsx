"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, MapPin } from "lucide-react";
import Pagination from "@/components/admin/Pagination";
import { AdminTableSkeleton } from "@/components/admin/AdminSkeleton";
import { fetchAdminJson, getAdminCache, invalidateAdminCache } from "@/lib/adminCache";

interface RoadmapStep {
  _id: string;
  id: number;
  phase: string;
  title: string;
  status: "completed" | "current" | "upcoming";
  technologies?: ({ _id: string; name: string } | null)[];
}
const PAGE_SIZE = 10;

const statusColors: Record<string, string> = {
  completed: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  current: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  upcoming: "text-slate-400 bg-slate-800 border-white/5",
};

export default function RoadmapPage() {
  const initialUrl = `/api/roadmap?page=1&limit=${PAGE_SIZE}`;
  const initialCached = getAdminCache<{ items?: RoadmapStep[]; total?: number }>(initialUrl);

  const [items, setItems] = useState<RoadmapStep[]>(() => initialCached?.items || []);
  const [total, setTotal] = useState(() => initialCached?.total || 0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(() => !initialCached);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchData = async (p: number) => {
    const url = `/api/roadmap?page=${p}&limit=${PAGE_SIZE}`;
    const cached = getAdminCache<{ items?: RoadmapStep[]; total?: number }>(url);
    if (cached) {
      setItems(Array.isArray(cached.items) ? cached.items : []);
      setTotal(cached.total || 0);
      setLoading(false);
    } else {
      setLoading(true);
    }
    try {
      const data = await fetchAdminJson<{ items?: RoadmapStep[]; total?: number }>(url);
      setItems(Array.isArray(data.items) ? data.items : []);
      setTotal(data.total || 0);
    } catch {
      if (!cached) {
        setItems([]);
        setTotal(0);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(page); }, [page]);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete roadmap step "${title}"?`)) return;
    setDeleting(id);
    const res = await fetch(`/api/roadmap/${id}`, { method: "DELETE" });
    if (res.ok) {
      invalidateAdminCache("/api/roadmap");
      invalidateAdminCache("/api/admin/stats");
      fetchData(page);
    }
    else alert("Failed to delete.");
    setDeleting(null);
  };

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <p className="text-xs text-pink-400 font-bold uppercase tracking-widest mb-1">Developer Journey</p>
          <h1 className="text-2xl font-black text-white">Roadmap</h1>
          <p className="text-slate-500 text-xs mt-1">{total} total records</p>
        </div>
        <Link href="/admin/roadmap/create" className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-pink-600 hover:bg-pink-500 text-white font-bold text-sm rounded-xl transition-colors shadow-lg shadow-pink-500/20 w-fit">
          <Plus className="h-4 w-4" /> Add Phase
        </Link>
      </div>

      <div className="bg-slate-900/60 border border-white/5 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-[700px]">
            <div className="grid grid-cols-[auto_1fr_1fr_1fr_7rem] gap-4 px-5 py-3 bg-slate-900/80 border-b border-white/5">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider w-10">#</span>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Phase / Title</span>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Status</span>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Technologies</span>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Actions</span>
        </div>

        {loading ? (
          <AdminTableSkeleton rows={5} cols={4} />
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <MapPin className="h-8 w-8 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">No roadmap phases. <Link href="/admin/roadmap/create" className="text-pink-400 hover:underline">Add one →</Link></p>
          </div>
        ) : items.map((step) => {
          const technologies = (step.technologies ?? []).filter((t): t is { _id: string; name: string } => Boolean(t));
          return (
          <div key={step._id} className="grid grid-cols-[auto_1fr_1fr_1fr_7rem] gap-4 px-5 py-4 border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors items-center">
            <div className="w-8 h-8 rounded-lg bg-slate-800 border border-white/5 flex items-center justify-center text-xs font-black text-slate-400">{step.id}</div>
            <div>
              <p className="text-xs text-slate-500 font-semibold">{step.phase}</p>
              <p className="text-sm font-semibold text-white">{step.title}</p>
            </div>
            <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold border capitalize w-fit ${statusColors[step.status]}`}>{step.status}</span>
            <div className="flex flex-wrap gap-1">
              {technologies.slice(0, 3).map(t => (
                <span key={t._id} className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-slate-800 border border-white/5 text-slate-300">{t.name}</span>
              ))}
              {technologies.length > 3 && <span className="text-[10px] text-slate-500">+{technologies.length - 3}</span>}
            </div>
            <div className="flex items-center gap-2 justify-end">
              <Link href={`/admin/roadmap/${step._id}/edit`} className="p-2 rounded-lg bg-slate-800 border border-white/5 text-slate-400 hover:text-pink-300 hover:border-pink-500/20 transition-colors">
                <Pencil className="h-3.5 w-3.5" />
              </Link>
              <button onClick={() => handleDelete(step._id, step.title)} disabled={deleting === step._id} className="p-2 rounded-lg bg-slate-800 border border-white/5 text-slate-400 hover:text-red-400 hover:border-red-500/20 transition-colors disabled:opacity-40 cursor-pointer">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          );
        })}
          </div>
        </div>
      </div>
      <Pagination page={page} pages={Math.ceil(total / PAGE_SIZE)} total={total} limit={PAGE_SIZE} onPageChange={setPage} />
    </div>
  );
}
