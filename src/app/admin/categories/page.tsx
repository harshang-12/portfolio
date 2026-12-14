"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, Layers } from "lucide-react";
import Pagination from "@/components/admin/Pagination";
import { AdminTableSkeleton } from "@/components/admin/AdminSkeleton";
import { fetchAdminJson, getAdminCache, invalidateAdminCache } from "@/lib/adminCache";

interface Category {
  _id: string;
  title: string;
  iconName?: string;
  color?: string;
  skills?: ({ _id: string; name: string; image?: string; slug?: string; color?: string } | null)[];
}

const PAGE_SIZE = 10;

export default function CategoriesPage() {
  const initialUrl = `/api/categories?page=1&limit=${PAGE_SIZE}`;
  const initialCached = getAdminCache<{ categories?: Category[]; total?: number }>(initialUrl);

  const [items, setItems] = useState<Category[]>(() => initialCached?.categories || []);
  const [total, setTotal] = useState(() => initialCached?.total || 0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(() => !initialCached);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchData = async (p: number) => {
    const url = `/api/categories?page=${p}&limit=${PAGE_SIZE}`;
    const cached = getAdminCache<{ categories?: Category[]; total?: number }>(url);
    if (cached) {
      setItems(Array.isArray(cached.categories) ? cached.categories : []);
      setTotal(cached.total || 0);
      setLoading(false);
    } else {
      setLoading(true);
    }
    try {
      const data = await fetchAdminJson<{ categories?: Category[]; total?: number }>(url);
      setItems(Array.isArray(data.categories) ? data.categories : []);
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
    if (!confirm(`Delete category "${name}"?`)) return;
    setDeleting(id);
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      invalidateAdminCache("/api/categories");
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
          <p className="text-xs text-purple-400 font-bold uppercase tracking-widest mb-1">Tech Stack</p>
          <h1 className="text-2xl font-black text-white">Skill Categories</h1>
          <p className="text-slate-500 text-xs mt-1">{total} total records</p>
        </div>
        <Link href="/admin/categories/create" className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-purple-500 hover:bg-purple-400 text-white font-bold text-sm rounded-xl transition-colors shadow-lg shadow-purple-500/20 w-fit">
          <Plus className="h-4 w-4" /> Add Category
        </Link>
      </div>

      <div className="bg-slate-900/60 border border-white/5 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-[640px]">
            <div className="grid grid-cols-[1fr_1fr_auto_7rem] gap-4 px-5 py-3 bg-slate-900/80 border-b border-white/5">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Title</span>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Skills</span>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Icon</span>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Actions</span>
        </div>

        {loading ? (
          <AdminTableSkeleton rows={5} cols={3} />
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <Layers className="h-8 w-8 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">No categories. <Link href="/admin/categories/create" className="text-purple-400 hover:underline">Add one →</Link></p>
          </div>
        ) : items.map((cat) => {
          const skills = (cat.skills ?? []).filter((s): s is NonNullable<typeof s> => Boolean(s));
          return (
          <div key={cat._id} className="grid grid-cols-[1fr_1fr_auto_7rem] gap-4 px-5 py-4 border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors items-center">
            <div>
              <p className="text-sm font-semibold text-white">{cat.title}</p>
            </div>
            <div className="flex flex-wrap gap-1">
              {skills.slice(0, 4).map((s) => (
                <span key={s._id} className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800 border border-white/5 text-slate-300">{s.name}</span>
              ))}
              {skills.length > 4 && <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800 border border-white/5 text-slate-500">+{skills.length - 4}</span>}
            </div>
            <span className="text-xs text-slate-500 font-mono">{cat.iconName || "—"}</span>
            <div className="flex items-center gap-2 justify-end">
              <Link href={`/admin/categories/${cat._id}/edit`} className="p-2 rounded-lg bg-slate-800 border border-white/5 text-slate-400 hover:text-purple-300 hover:border-purple-500/20 transition-colors" title="Edit">
                <Pencil className="h-3.5 w-3.5" />
              </Link>
              <button onClick={() => handleDelete(cat._id, cat.title)} disabled={deleting === cat._id} className="p-2 rounded-lg bg-slate-800 border border-white/5 text-slate-400 hover:text-red-400 hover:border-red-500/20 transition-colors disabled:opacity-40 cursor-pointer" title="Delete">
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
