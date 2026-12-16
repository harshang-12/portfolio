"use client";
import { useEffect, useState } from "react";
import { Save, Plus, Trash2, User } from "lucide-react";
import { FormField, Input, TextArea } from "@/components/admin/FormField";
import ImageUpload from "@/components/admin/ImageUpload";
import { fetchAdminJson, getAdminCache, invalidateAdminCache } from "@/lib/adminCache";

interface Education {
  degree: string; school: string; location: string; graduationYear: string;
}

interface PersonalData {
  name: string; role: string; titles: string[]; location: string; locationShort: string;
  experienceYears: string; email: string; phone: string; linkedin: string; github: string;
  profileImage: string; resumeUrl: string; bio: string; aboutMe: string[]; services: string[]; softSkills: string[];
  languages: string[]; interests: string[]; education: Education[];
}

const defaultData: PersonalData = {
  name: "", role: "", titles: [], location: "", locationShort: "",
  experienceYears: "", email: "", phone: "", linkedin: "", github: "",
  profileImage: "", resumeUrl: "", bio: "", aboutMe: [], services: [], softSkills: [], languages: [], interests: [],
  education: [],
};

export default function PersonalPage() {
  const initialCached = getAdminCache<Partial<PersonalData> & { _id?: string }>("/api/personal");
  const normalizePersonal = (data: Partial<PersonalData>) => ({
    ...defaultData,
    ...data,
    profileImage: data.profileImage || "",
    resumeUrl: data.resumeUrl || "",
    titles: Array.isArray(data.titles) ? data.titles : [],
    aboutMe: Array.isArray(data.aboutMe) ? data.aboutMe : [],
    services: Array.isArray(data.services) ? data.services : [],
    softSkills: Array.isArray(data.softSkills) ? data.softSkills : [],
    languages: Array.isArray(data.languages) ? data.languages : [],
    interests: Array.isArray(data.interests) ? data.interests : [],
    education: Array.isArray(data.education) ? data.education : [],
  });

  const [form, setForm] = useState<PersonalData>(() =>
    initialCached?._id ? normalizePersonal(initialCached) : defaultData
  );
  const [loading, setLoading] = useState(() => !initialCached?._id);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAdminJson<Partial<PersonalData> & { _id?: string }>("/api/personal")
      .then(data => {
        if (data?._id) {
          setForm(normalizePersonal(data));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const set = <K extends keyof PersonalData>(field: K, val: PersonalData[K]) => setForm(p => ({ ...p, [field]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess(false);
    try {
      const res = await fetch("/api/personal", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) { invalidateAdminCache("/api/personal"); setSuccess(true); setTimeout(() => setSuccess(false), 3000); }
      else { const d = await res.json(); setError(d.error || "Failed to save."); }
    } catch { setError("Server error."); }
    finally { setSaving(false); }
  };

  const updateEdu = (i: number, field: keyof Education, val: string) => {
    const updated = [...form.education];
    updated[i] = { ...updated[i], [field]: val };
    set("education", updated);
  };

  if (loading) return <div className="p-8 flex justify-center items-center min-h-[300px]"><div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <p className="text-xs text-indigo-400 font-bold uppercase tracking-widest mb-1">Profile</p>
        <h1 className="text-2xl font-black text-white">Personal Info</h1>
        <p className="text-slate-500 text-xs mt-1">Controls the hero section and about page content.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        {/* Identity */}
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-4 sm:p-6 space-y-4">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-2"><User className="h-3.5 w-3.5" /> Identity</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 [&>*]:min-w-0">
            <FormField label="Full Name" required><Input value={form.name} onChange={e => set("name", e.target.value)} placeholder="Harshang Suthar" required /></FormField>
            <FormField label="Core Role"><Input value={form.role} onChange={e => set("role", e.target.value)} placeholder="Full Stack Developer" /></FormField>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 [&>*]:min-w-0">
            <FormField label="Email"><Input type="email" value={form.email} onChange={e => set("email", e.target.value)} /></FormField>
            <FormField label="Phone"><Input value={form.phone} onChange={e => set("phone", e.target.value)} /></FormField>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 [&>*]:min-w-0">
            <FormField label="Location"><Input value={form.location} onChange={e => set("location", e.target.value)} placeholder="Surat, Gujarat, India" /></FormField>
            <FormField label="Experience Years"><Input value={form.experienceYears} onChange={e => set("experienceYears", e.target.value)} placeholder="3+" /></FormField>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 [&>*]:min-w-0">
            <FormField label="LinkedIn URL"><Input value={form.linkedin} onChange={e => set("linkedin", e.target.value)} /></FormField>
            <FormField label="GitHub URL"><Input value={form.github} onChange={e => set("github", e.target.value)} /></FormField>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 [&>*]:min-w-0">
            <ImageUpload
              value={form.profileImage}
              onChange={val => set("profileImage", val)}
              label="Profile / Hero Photo"
              hint="Upload your photo displayed in the Hero section."
            />
            <ImageUpload
              value={form.resumeUrl}
              onChange={val => set("resumeUrl", val)}
              accept="application/pdf,.pdf"
              label="Resume (PDF)"
              hint="Upload your resume PDF for the Hero download button."
            />
          </div>
          <FormField label="Short Bio"><TextArea value={form.bio} onChange={e => set("bio", e.target.value)} rows={2} /></FormField>
          <FormField label="Rotating Titles (comma-separated)" hint="Used in hero typewriter animation">
            <Input value={form.titles.join(", ")} onChange={e => set("titles", e.target.value.split(",").map(s => s.trim()))} placeholder="Full Stack Developer, MERN Specialist, …" />
          </FormField>
        </div>

        {/* Services */}
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-4 sm:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider">Services</h2>
            <button type="button" onClick={() => set("services", [...form.services, ""])} className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold uppercase flex items-center gap-1 cursor-pointer">
              <Plus className="h-3 w-3" /> Add
            </button>
          </div>
          {form.services.map((s, i) => (
            <div key={i} className="flex gap-2">
              <Input value={s} onChange={e => { const a = [...form.services]; a[i] = e.target.value; set("services", a); }} placeholder="Service offer…" className="flex-1" />
              <button type="button" onClick={() => set("services", form.services.filter((_, idx) => idx !== i))} className="p-2.5 rounded-xl bg-slate-900 border border-white/5 text-slate-500 hover:text-red-400 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          ))}
        </div>

        {/* Education */}
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider">Education</h2>
            <button type="button" onClick={() => set("education", [...form.education, { degree: "", school: "", location: "", graduationYear: "" }])} className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold uppercase flex items-center gap-1 cursor-pointer">
              <Plus className="h-3 w-3" /> Add
            </button>
          </div>
          {form.education.map((edu, i) => (
            <div key={i} className="p-4 bg-slate-900 border border-white/5 rounded-xl space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <FormField label="Degree"><Input value={edu.degree} onChange={e => updateEdu(i, "degree", e.target.value)} placeholder="B.Tech Computer Science" /></FormField>
                <FormField label="School"><Input value={edu.school} onChange={e => updateEdu(i, "school", e.target.value)} placeholder="University Name" /></FormField>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <FormField label="Location"><Input value={edu.location} onChange={e => updateEdu(i, "location", e.target.value)} /></FormField>
                <FormField label="Year"><Input value={edu.graduationYear} onChange={e => updateEdu(i, "graduationYear", e.target.value)} placeholder="2024" /></FormField>
              </div>
              <div className="flex justify-end">
                <button type="button" onClick={() => set("education", form.education.filter((_, idx) => idx !== i))} className="text-[10px] text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer font-bold uppercase"><Trash2 className="h-3 w-3" /> Remove</button>
              </div>
            </div>
          ))}
        </div>

        {error && <div className="text-sm text-red-400 bg-red-950/20 border border-red-500/10 px-4 py-3 rounded-xl">{error}</div>}
        {success && <div className="text-sm text-emerald-400 bg-emerald-950/20 border border-emerald-500/10 px-4 py-3 rounded-xl">✓ Personal info saved successfully!</div>}

        <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-3 bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-sm rounded-xl transition-colors disabled:opacity-60 cursor-pointer">
          <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
