"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { FormField, Input } from "@/components/admin/FormField";
import ImageUpload from "@/components/admin/ImageUpload";

export default function CreateSkillPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    iconName: "",
    slug: "",
    color: "",
    image: "",
  });

  const set = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { setError("Name is required."); return; }

    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        router.push("/admin/skills");
      } else {
        const data = await res.json();
        setError(data.error || "Failed to create skill.");
      }
    } catch {
      setError("Server error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6 sm:mb-8">
        <Link href="/admin/skills" className="p-2 rounded-xl bg-slate-900 border border-white/5 text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <p className="text-xs text-indigo-400 font-bold uppercase tracking-widest">Skills Master</p>
          <h1 className="text-2xl font-black text-white">Add New Skill</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6 space-y-5">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider">Basic Info</h2>

          <FormField label="Skill Name" required>
            <Input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="e.g. React.js"
              required
            />
          </FormField>

          <FormField label="Lucide Fallback Icon" hint="Icon name from lucide-react library. Used if no image or CDN icon available.">
            <Input
              value={form.iconName}
              onChange={(e) => set("iconName", e.target.value)}
              placeholder="e.g. Layers, Code2, Database"
            />
          </FormField>
        </div>

        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-4 sm:p-6 space-y-5">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider">Brand Icon (Simple Icons CDN)</h2>
          <p className="text-[11px] text-slate-500">If you provide a slug + color, the icon will be loaded from simpleicons.org. Uploaded image takes priority over CDN.</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 [&>*]:min-w-0">
            <FormField label="Simple Icons Slug" hint="e.g. 'react', 'mongodb', 'nodejs'">
              <Input
                value={form.slug}
                onChange={(e) => set("slug", e.target.value)}
                placeholder="react"
                className="font-mono"
              />
            </FormField>
            <FormField label="Brand Hex Color" hint="Without #, e.g. '61DAFB'">
              <div className="flex gap-2 items-center">
                <Input
                  value={form.color}
                  onChange={(e) => set("color", e.target.value.replace("#", ""))}
                  placeholder="61DAFB"
                  className="font-mono flex-1"
                />
                {form.color && (
                  <div className="w-9 h-9 rounded-lg border border-white/10 shrink-0" style={{ backgroundColor: `#${form.color}` }} />
                )}
              </div>
            </FormField>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-6">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-4">Upload Custom Icon</h2>
          <ImageUpload
            value={form.image}
            onChange={(url) => set("image", url)}
            label="Skill Icon / Image"
            hint="Upload a PNG, SVG, or WebP icon. This takes priority over CDN icons."
          />
        </div>

        {error && (
          <div className="text-sm text-red-400 bg-red-950/20 border border-red-500/10 px-4 py-3 rounded-xl">{error}</div>
        )}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-sm rounded-xl transition-colors disabled:opacity-60 cursor-pointer shadow-lg shadow-indigo-500/20"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving…" : "Save Skill"}
          </button>
          <Link href="/admin/skills" className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm rounded-xl transition-colors">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
