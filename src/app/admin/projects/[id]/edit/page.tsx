"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { FormField, Input, TextArea } from "@/components/admin/FormField";
import SkillSelector from "@/components/admin/SkillSelector";
import ImageUpload from "@/components/admin/ImageUpload";

export default function EditProjectPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "", category: "", categoryLabel: "", image: "",
    description: "", tech: [] as string[], liveUrl: "", githubUrl: "",
  });

  useEffect(() => {
    fetch(`/api/projects/${id}`).then(r => r.json()).then(data => {
      setForm({
        title: data.title || "",
        category: data.category || "",
        categoryLabel: data.categoryLabel || "",
        image: data.image || "",
        description: data.description || "",
        tech: (Array.isArray(data.tech) ? data.tech : []).filter(Boolean).map((t: { _id?: string } | string) => (typeof t === "string" ? t : t._id || "")).filter(Boolean),
        liveUrl: data.liveUrl || "",
        githubUrl: data.githubUrl || "",
      });
    }).finally(() => setLoading(false));
  }, [id]);

  const set = <K extends keyof typeof form>(field: K, val: (typeof form)[K]) => setForm(p => ({ ...p, [field]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) router.push("/admin/projects");
      else { const d = await res.json(); setError(d.error || "Failed to update."); }
    } catch { setError("Server error."); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="p-8 flex justify-center items-center min-h-[300px]"><div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      <div className="flex items-center gap-3 mb-6 sm:mb-8">
        <Link href="/admin/projects" className="p-2 rounded-xl bg-slate-900 border border-white/5 text-slate-400 hover:text-white transition-colors"><ArrowLeft className="h-4 w-4" /></Link>
        <div>
          <p className="text-xs text-orange-400 font-bold uppercase tracking-widest">Projects</p>
          <h1 className="text-2xl font-black text-white">Edit Project</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-4 sm:p-6 space-y-5">
          <FormField label="Project Title" required>
            <Input value={form.title} onChange={e => set("title", e.target.value)} required />
          </FormField>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 [&>*]:min-w-0">
            <FormField label="Category Code">
              <Input value={form.category} onChange={e => set("category", e.target.value)} />
            </FormField>
            <FormField label="Category Label">
              <Input value={form.categoryLabel} onChange={e => set("categoryLabel", e.target.value)} />
            </FormField>
          </div>
          <FormField label="Description">
            <TextArea value={form.description} onChange={e => set("description", e.target.value)} rows={3} />
          </FormField>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 [&>*]:min-w-0">
            <FormField label="Live URL">
              <Input value={form.liveUrl} onChange={e => set("liveUrl", e.target.value)} />
            </FormField>
            <FormField label="GitHub URL">
              <Input value={form.githubUrl} onChange={e => set("githubUrl", e.target.value)} />
            </FormField>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6">
          <ImageUpload value={form.image} onChange={val => set("image", val)} label="Project Banner / Mockup" hint="Replace or upload a new project image." />
        </div>

        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6">
          <SkillSelector label="Tech Stack Used" selected={form.tech} onChange={ids => set("tech", ids)} />
        </div>

        {error && <div className="text-sm text-red-400 bg-red-950/20 border border-red-500/10 px-4 py-3 rounded-xl">{error}</div>}

        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-400 text-white font-bold text-sm rounded-xl transition-colors disabled:opacity-60 cursor-pointer">
            <Save className="h-4 w-4" /> {saving ? "Saving…" : "Update Project"}
          </button>
          <Link href="/admin/projects" className="px-6 py-3 bg-slate-800 text-slate-300 font-semibold text-sm rounded-xl hover:bg-slate-700 transition-colors">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
