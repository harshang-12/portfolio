"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { CheckCircle, Search, X } from "lucide-react";
import { fetchAdminJson, getAdminCache } from "@/lib/adminCache";

interface Skill {
  _id: string;
  name: string;
  image?: string;
  slug?: string;
  color?: string;
}

interface SkillSelectorProps {
  label?: string;
  selected: string[]; // array of skill _id strings
  onChange: (ids: string[]) => void;
}

export default function SkillSelector({ label = "Select Skills", selected, onChange }: SkillSelectorProps) {
  const skillsUrl = "/api/skills?limit=200";
  const initialCached = getAdminCache<{ skills?: Skill[] }>(skillsUrl);

  const [skills, setSkills] = useState<Skill[]>(() => initialCached?.skills || []);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(() => !initialCached);

  useEffect(() => {
    fetchAdminJson<{ skills?: Skill[] }>(skillsUrl)
      .then((data) => setSkills(data.skills || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  const filtered = skills.filter((s) =>
    s.name && s.name.toLowerCase().includes(search.toLowerCase())
  );

  const getIcon = (skill: Skill) => {
    if (skill.image) return <Image src={skill.image} alt={skill.name} width={16} height={16} unoptimized className="h-4 w-4 object-contain" />;
    if (skill.slug) return <Image src={`https://cdn.simpleicons.org/${skill.slug}/${skill.color || "FFFFFF"}`} alt={skill.name} width={16} height={16} unoptimized className="h-4 w-4 object-contain" />;
    return <div className="h-4 w-4 rounded-full bg-slate-600" />;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</label>
        {selected.length > 0 && (
          <span className="text-[10px] bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 px-2 py-0.5 rounded-full font-bold">
            {selected.length} selected
          </span>
        )}
      </div>

      {/* Search */}
      <div className="relative mb-3">
        <Search className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search skills..."
          className="w-full pl-8 pr-3 py-2 text-xs rounded-lg bg-slate-900 border border-white/5 text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500/40"
        />
        {search && (
          <button onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Skills Grid */}
      {loading ? (
        <div className="text-xs text-slate-500 p-4 text-center">Loading skills...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 max-h-64 overflow-y-auto pr-1 scrollbar-thin">
          {filtered.map((skill) => {
            const isSelected = selected.includes(skill._id);
            return (
              <button
                key={skill._id}
                type="button"
                onClick={() => toggle(skill._id)}
                className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition-all border text-left cursor-pointer ${
                  isSelected
                    ? "bg-indigo-500/15 border-indigo-500/30 text-white font-semibold"
                    : "bg-slate-900/60 border-white/5 text-slate-400 hover:text-white hover:border-white/10"
                }`}
              >
                {getIcon(skill)}
                <span className="truncate flex-1">{skill.name}</span>
                {isSelected && <CheckCircle className="h-3 w-3 text-indigo-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
