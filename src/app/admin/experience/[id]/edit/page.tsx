"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Plus, Trash2 } from "lucide-react";
import { FormField, Input } from "@/components/admin/FormField";
import SkillSelector from "@/components/admin/SkillSelector";

export default function EditExperiencePage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    id: "", role: "", company: "", location: "", period: "",
    tags: [] as string[], description: [""],
  });

  useEffect(() => {
    fetch(`/api/experience/${id}`).then(r => r.json()).then(data => {
      setForm({
        id: data.id || "",
        role: data.role || "",
        company: data.company || "",
        location: data.location || "",
        period: data.period || "",
        tags: (Array.isArray(data.tags) ? data.tags : []).filter(Boolean).map((t: { _id?: string } | string) => (typeof t === "string" ? t : t._id || "")).filter(Boolean),
        description: data.description?.length ? data.description : [""],
      });
    }).finally(() => setLoading(false));
  }, [id]);

  const updateDesc = (i: number, val: string) => {
    const d = [...form.description]; d[i] = val; setForm(p => ({ ...p, description: d }));
  };
  const addDesc = () => setForm(p => ({ ...p, description: [...p.description, ""] }));
  const removeDesc = (i: number) => setForm(p => ({ ...p, description: p.description.filter((_, idx) => idx !== i) }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/experience/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, description: form.description.filter(Boolean) }),
      });
      if (res.ok) router.push("/admin/experience");
      else { const d = await res.json(); setError(d.error || "Failed to update."); }
    } catch { setError("Server error."); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="p-8 flex justify-center items-center min-h-[300px]"><div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      <div className="flex items-center gap-3 mb-6 sm:mb-8">
        <Link href="/admin/experience" className="p-2 rounded-xl bg-slate-900 border border-white/5 text-slate-400 hover:text-white transition-colors"><ArrowLeft className="h-4 w-4" /></Link>
        <div>
          <p className="text-xs text-emerald-400 font-bold uppercase tracking-widest">Experience</p>
          <h1 className="text-2xl font-black text-white">Edit Position</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-4 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 [&>*]:min-w-0">
            <FormField label="Role" required><Input value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))} required /></FormField>
            <FormField label="Company" required><Input value={form.company} onChange={e => setForm(p => ({ ...p, company: e.target.value }))} required /></FormField>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 [&>*]:min-w-0">
            <FormField label="Period"><Input value={form.period} onChange={e => setForm(p => ({ ...p, period: e.target.value }))} /></FormField>
            <FormField label="Location"><Input value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} /></FormField>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6">
          <SkillSelector label="Technology Tags" selected={form.tags} onChange={ids => setForm(p => ({ ...p, tags: ids }))} />
        </div>

        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider">Key Responsibilities</h2>
            <button type="button" onClick={addDesc} className="flex items-center gap-1 text-[10px] text-indigo-400 hover:text-indigo-300 font-bold uppercase tracking-wider cursor-pointer"><Plus className="h-3 w-3" /> Add Point</button>
          </div>
          {form.description.map((d, i) => (
            <div key={i} className="flex gap-2">
              <Input value={d} onChange={e => updateDesc(i, e.target.value)} placeholder={`Point ${i + 1}…`} className="flex-1" />
              {form.description.length > 1 && (
                <button type="button" onClick={() => removeDesc(i)} className="p-2.5 rounded-xl bg-slate-900 border border-white/5 text-slate-500 hover:text-red-400 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
              )}
            </div>
          ))}
        </div>

        {error && <div className="text-sm text-red-400 bg-red-950/20 border border-red-500/10 px-4 py-3 rounded-xl">{error}</div>}

        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl transition-colors disabled:opacity-60 cursor-pointer">
            <Save className="h-4 w-4" /> {saving ? "Saving…" : "Update Position"}
          </button>
          <Link href="/admin/experience" className="px-6 py-3 bg-slate-800 text-slate-300 font-semibold text-sm rounded-xl hover:bg-slate-700 transition-colors">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
