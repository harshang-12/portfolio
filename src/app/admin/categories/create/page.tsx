"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { FormField, Input } from "@/components/admin/FormField";
import SkillSelector from "@/components/admin/SkillSelector";

export default function CreateCategoryPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", iconName: "", color: "", skills: [] as string[] });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { setError("Title is required."); return; }
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) router.push("/admin/categories");
      else { const d = await res.json(); setError(d.error || "Failed to create."); }
    } catch { setError("Server error."); }
    finally { setSaving(false); }
  };

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      <div className="flex items-center gap-3 mb-6 sm:mb-8">
        <Link href="/admin/categories" className="p-2 rounded-xl bg-slate-900 border border-white/5 text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <p className="text-xs text-purple-400 font-bold uppercase tracking-widest">Skill Categories</p>
          <h1 className="text-2xl font-black text-white">Add Category</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6 space-y-5">
          <FormField label="Category Title" required>
            <Input value={form.title} onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Frontend, Backend" required />
          </FormField>
          <FormField label="Lucide Icon Name" hint="e.g. Monitor, Server, Database">
            <Input value={form.iconName} onChange={(e) => setForm(p => ({ ...p, iconName: e.target.value }))} placeholder="Monitor" />
          </FormField>
        </div>

        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6">
          <SkillSelector label="Assign Skills to this Category" selected={form.skills} onChange={(ids) => setForm(p => ({ ...p, skills: ids }))} />
        </div>

        {error && <div className="text-sm text-red-400 bg-red-950/20 border border-red-500/10 px-4 py-3 rounded-xl">{error}</div>}

        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-3 bg-purple-500 hover:bg-purple-400 text-white font-bold text-sm rounded-xl transition-colors disabled:opacity-60 cursor-pointer">
            <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save Category"}
          </button>
          <Link href="/admin/categories" className="px-6 py-3 bg-slate-800 text-slate-300 font-semibold text-sm rounded-xl hover:bg-slate-700 transition-colors">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
