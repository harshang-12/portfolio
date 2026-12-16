"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Pencil, Trash2, FolderKanban } from "lucide-react";
import Pagination from "@/components/admin/Pagination";
import { AdminTableSkeleton } from "@/components/admin/AdminSkeleton";
import { fetchAdminJson, getAdminCache, invalidateAdminCache } from "@/lib/adminCache";

interface Project {
  _id: string;
  title: string;
  category: string;
  categoryLabel: string;
  image?: string;
  description: string;
  tech?: ({ _id: string; name: string } | null)[];
}
const PAGE_SIZE = 10;

export default function ProjectsPage() {
  const initialUrl = `/api/projects?page=1&limit=${PAGE_SIZE}`;
  const initialCached = getAdminCache<{ items?: Project[]; total?: number }>(initialUrl);

  const [items, setItems] = useState<Project[]>(() => initialCached?.items || []);
  const [total, setTotal] = useState(() => initialCached?.total || 0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(() => !initialCached);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchData = async (p: number) => {
    const url = `/api/projects?page=${p}&limit=${PAGE_SIZE}`;
    const cached = getAdminCache<{ items?: Project[]; total?: number }>(url);
    if (cached) {
      setItems(Array.isArray(cached.items) ? cached.items : []);
      setTotal(cached.total || 0);
      setLoading(false);
    } else {
      setLoading(true);
    }
    try {
      const data = await fetchAdminJson<{ items?: Project[]; total?: number }>(url);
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

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete project "${name}"? This will also delete its uploaded image.`)) return;
    setDeleting(id);
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      invalidateAdminCache("/api/projects");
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
          <p className="text-xs text-orange-400 font-bold uppercase tracking-widest mb-1">Portfolio</p>
          <h1 className="text-2xl font-black text-white">Projects</h1>
          <p className="text-slate-500 text-xs mt-1">{total} total records</p>
        </div>
        <Link href="/admin/projects/create" className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-orange-500 hover:bg-orange-400 text-white font-bold text-sm rounded-xl transition-colors shadow-lg shadow-orange-500/20 w-fit">
          <Plus className="h-4 w-4" /> Add Project
        </Link>
      </div>

      <div className="bg-slate-900/60 border border-white/5 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-[720px]">
            <div className="grid grid-cols-[4rem_1fr_1fr_1fr_7rem] gap-4 px-5 py-3 bg-slate-900/80 border-b border-white/5">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Image</span>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Title</span>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Category</span>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tech Stack</span>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Actions</span>
        </div>

        {loading ? (
          <AdminTableSkeleton rows={5} cols={4} />
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <FolderKanban className="h-8 w-8 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">No projects yet. <Link href="/admin/projects/create" className="text-orange-400 hover:underline">Add one →</Link></p>
          </div>
        ) : items.map((project) => {
          const tech = (project.tech ?? []).filter((t): t is { _id: string; name: string } => Boolean(t));
          return (
          <div key={project._id} className="grid grid-cols-[4rem_1fr_1fr_1fr_7rem] gap-4 px-5 py-4 border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors items-center">
            <div className="relative w-14 h-10 rounded-lg bg-slate-800 border border-white/5 overflow-hidden">
              {project.image ? <Image src={project.image} alt={project.title} fill sizes="56px" unoptimized className="object-cover" /> : <FolderKanban className="h-5 w-5 text-slate-600 m-auto mt-2.5" />}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{project.title}</p>
              <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{project.description}</p>
            </div>
            <span className="text-xs text-slate-400 font-mono">{project.categoryLabel || project.category}</span>
            <div className="flex flex-wrap gap-1">
              {tech.slice(0, 3).map((t) => (
                <span key={t._id} className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-slate-800 border border-white/5 text-slate-300">{t.name}</span>
              ))}
              {tech.length > 3 && <span className="text-[10px] text-slate-500">+{tech.length - 3}</span>}
            </div>
            <div className="flex items-center gap-2 justify-end">
              <Link href={`/admin/projects/${project._id}/edit`} className="p-2 rounded-lg bg-slate-800 border border-white/5 text-slate-400 hover:text-orange-300 hover:border-orange-500/20 transition-colors">
                <Pencil className="h-3.5 w-3.5" />
              </Link>
              <button onClick={() => handleDelete(project._id, project.title)} disabled={deleting === project._id} className="p-2 rounded-lg bg-slate-800 border border-white/5 text-slate-400 hover:text-red-400 hover:border-red-500/20 transition-colors disabled:opacity-40 cursor-pointer">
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
