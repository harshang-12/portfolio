"use client";
import { useEffect, useState } from "react";
import { Trash2, MessageSquare, Mail, Calendar } from "lucide-react";
import Pagination from "@/components/admin/Pagination";
import { fetchAdminJson, getAdminCache, invalidateAdminCache } from "@/lib/adminCache";

interface Query {
  _id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}
const PAGE_SIZE = 10;

export default function QueriesPage() {
  const initialCached = getAdminCache<Query[]>("/api/contact");
  const [items, setItems] = useState<Query[]>(() => (Array.isArray(initialCached) ? initialCached : []));
  const [loading, setLoading] = useState(() => !initialCached);
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<string | null>(null);

  const pageItems = items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    fetchAdminJson<Query[]>("/api/contact")
      .then(d => setItems(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this message? This cannot be undone.")) return;
    setDeleting(id);
    const res = await fetch(`/api/contact/${id}`, { method: "DELETE" });
    if (res.ok) {
      invalidateAdminCache("/api/contact");
      invalidateAdminCache("/api/admin/stats");
      setItems(prev => prev.filter(q => q._id !== id));
    }
    else alert("Failed to delete.");
    setDeleting(null);
  };

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <p className="text-xs text-sky-400 font-bold uppercase tracking-widest mb-1">Inbox</p>
        <h1 className="text-2xl font-black text-white">Contact Inquiries</h1>
        <p className="text-slate-500 text-xs mt-1">{items.length} total messages</p>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-slate-900/60 border border-white/5 rounded-2xl p-6 space-y-3">
              <div className="h-4 w-48 rounded bg-slate-800" />
              <div className="h-3 w-32 rounded bg-slate-800/70" />
              <div className="h-16 rounded-xl bg-slate-800/60" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-16 text-center">
          <MessageSquare className="h-10 w-10 text-slate-700 mx-auto mb-3" />
          <p className="text-slate-500">No messages yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pageItems.map((q) => (
            <div key={q._id} className="bg-slate-900/60 border border-white/5 rounded-2xl p-4 sm:p-6 hover:border-slate-700 transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-1">
                    <h3 className="text-sm font-bold text-white">{q.name}</h3>
                    <div className="flex items-center gap-1 text-[10px] text-slate-500">
                      <Mail className="h-3 w-3" /> {q.email}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-slate-600 mb-3">
                    <Calendar className="h-3 w-3" />
                    {new Date(q.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                  </div>
                  <p className="text-sm text-slate-300 bg-slate-800/60 border border-white/5 rounded-xl px-4 py-3 leading-relaxed">
                    {q.message}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(q._id)}
                  disabled={deleting === q._id}
                  className="p-2.5 rounded-xl bg-slate-800 border border-white/5 text-slate-500 hover:text-red-400 hover:border-red-500/20 transition-colors disabled:opacity-40 cursor-pointer shrink-0"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination page={page} pages={Math.ceil(items.length / PAGE_SIZE)} total={items.length} limit={PAGE_SIZE} onPageChange={setPage} />
    </div>
  );
}
