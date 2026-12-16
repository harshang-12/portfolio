"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { FormField, Input, TextArea, Select } from "@/components/admin/FormField";
import SkillSelector from "@/components/admin/SkillSelector";

export default function EditRoadmapPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    id: 1, phase: "", title: "", status: "upcoming" as "completed" | "current" | "upcoming",
    iconName: "", summary: "", technologies: [] as string[], skillsAcquired: "",
  });

  useEffect(() => {
    fetch(`/api/roadmap/${id}`).then(r => r.json()).then(data => {
      setForm({
        id: data.id || 1,
        phase: data.phase || "",
        title: data.title || "",
        status: data.status || "upcoming",
        iconName: data.iconName || "",
        summary: data.summary || "",
        technologies: (Array.isArray(data.technologies) ? data.technologies : []).filter(Boolean).map((t: { _id?: string } | string) => (typeof t === "string" ? t : t._id || "")).filter(Boolean),
        skillsAcquired: (Array.isArray(data.skillsAcquired) ? data.skillsAcquired : []).join(", "),
      });
    }).finally(() => setLoading(false));
  }, [id]);

  const set = <K extends keyof typeof form>(field: K, val: (typeof form)[K]) => setForm(p => ({ ...p, [field]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        skillsAcquired: form.skillsAcquired.split(",").map(s => s.trim()).filter(Boolean),
      };
      const res = await fetch(`/api/roadmap/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) router.push("/admin/roadmap");
      else { const d = await res.json(); setError(d.error || "Failed to update."); }
    } catch { setError("Server error."); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="p-8 flex justify-center items-center min-h-[300px]"><div className="w-6 h-6 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      <div className="flex items-center gap-3 mb-6 sm:mb-8">
        <Link href="/admin/roadmap" className="p-2 rounded-xl bg-slate-900 border border-white/5 text-slate-400 hover:text-white transition-colors"><ArrowLeft className="h-4 w-4" /></Link>
        <div>
          <p className="text-xs text-pink-400 font-bold uppercase tracking-widest">Roadmap</p>
          <h1 className="text-2xl font-black text-white">Edit Phase</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-4 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 [&>*]:min-w-0">
            <FormField label="Phase ID">
              <Input type="number" value={form.id} onChange={e => set("id", parseInt(e.target.value) || 1)} />
            </FormField>
            <FormField label="Phase Label">
              <Input value={form.phase} onChange={e => set("phase", e.target.value)} />
            </FormField>
            <FormField label="Status">
              <Select value={form.status} onChange={e => set("status", e.target.value as "completed" | "current" | "upcoming")}>
                <option value="completed">Completed</option>
                <option value="current">Current</option>
                <option value="upcoming">Upcoming</option>
              </Select>
            </FormField>
          </div>
          <FormField label="Title" required>
            <Input value={form.title} onChange={e => set("title", e.target.value)} required />
          </FormField>
          <FormField label="Lucide Icon Name">
            <Input value={form.iconName} onChange={e => set("iconName", e.target.value)} />
          </FormField>
          <FormField label="Summary">
            <TextArea value={form.summary} onChange={e => set("summary", e.target.value)} rows={2} />
          </FormField>
          <FormField label="Skills Acquired (comma-separated)">
            <Input value={form.skillsAcquired} onChange={e => set("skillsAcquired", e.target.value)} />
          </FormField>
        </div>

        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6">
          <SkillSelector label="Technologies Used" selected={form.technologies} onChange={ids => set("technologies", ids)} />
        </div>

        {error && <div className="text-sm text-red-400 bg-red-950/20 border border-red-500/10 px-4 py-3 rounded-xl">{error}</div>}

        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-3 bg-pink-600 hover:bg-pink-500 text-white font-bold text-sm rounded-xl transition-colors disabled:opacity-60 cursor-pointer">
            <Save className="h-4 w-4" /> {saving ? "Saving…" : "Update Phase"}
          </button>
          <Link href="/admin/roadmap" className="px-6 py-3 bg-slate-800 text-slate-300 font-semibold text-sm rounded-xl hover:bg-slate-700 transition-colors">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
