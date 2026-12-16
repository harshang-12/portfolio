"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { FormField, Input } from "@/components/admin/FormField";
import SkillSelector from "@/components/admin/SkillSelector";

export default function EditCategoryPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", iconName: "", color: "", skills: [] as string[] });

  useEffect(() => {
    fetch(`/api/categories/${id}`)
      .then(r => r.json())
      .then(data => {
        setForm({
          title: data.title || "",
          iconName: data.iconName || "",
          color: data.color || "",
          skills: (Array.isArray(data.skills) ? data.skills : []).filter(Boolean).map((s: { _id?: string } | string) => (typeof s === "string" ? s : s._id || "")).filter(Boolean),
        });
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) router.push("/admin/categories");
      else { const d = await res.json(); setError(d.error || "Failed to update."); }
    } catch { setError("Server error."); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="p-8 flex items-center justify-center min-h-[300px]"><div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      <div className="flex items-center gap-3 mb-6 sm:mb-8">
        <Link href="/admin/categories" className="p-2 rounded-xl bg-slate-900 border border-white/5 text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <p className="text-xs text-purple-400 font-bold uppercase tracking-widest">Skill Categories</p>
          <h1 className="text-2xl font-black text-white">Edit Category</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6 space-y-5">
          <FormField label="Category Title" required>
            <Input value={form.title} onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))} required />
          </FormField>
          <FormField label="Lucide Icon Name">
            <Input value={form.iconName} onChange={(e) => setForm(p => ({ ...p, iconName: e.target.value }))} />
          </FormField>
        </div>

        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6">
          <SkillSelector label="Assign Skills" selected={form.skills} onChange={(ids) => setForm(p => ({ ...p, skills: ids }))} />
        </div>

        {error && <div className="text-sm text-red-400 bg-red-950/20 border border-red-500/10 px-4 py-3 rounded-xl">{error}</div>}

        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-3 bg-purple-500 hover:bg-purple-400 text-white font-bold text-sm rounded-xl transition-colors disabled:opacity-60 cursor-pointer">
            <Save className="h-4 w-4" /> {saving ? "Saving…" : "Update Category"}
          </button>
          <Link href="/admin/categories" className="px-6 py-3 bg-slate-800 text-slate-300 font-semibold text-sm rounded-xl hover:bg-slate-700 transition-colors">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
