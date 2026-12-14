"use client";

import React, { useState } from "react";
import {
  Monitor,
  Server,
  Database,
  Cpu,
  ArrowRight,
  Code2,
  Globe,
  Shield,
  Zap,
  Cloud,
  Layers,
  Sliders,
  CheckCircle2,
  HardDrive,
  Lock,
  Key,
  Users,
  Columns,
  Briefcase,
  Workflow,
  Repeat,
  Activity,
  Palette,
  Layout,
  Compass,
  FileCode,
  Terminal
} from "lucide-react";
import { motion } from "framer-motion";
import { usePortfolio } from "@/context/PortfolioContext";

// Mapped object of imported lucide icons to bypass tree-shaking and dynamic string resolution
const lucideIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  Monitor,
  Server,
  Database,
  Cpu,
  ArrowRight,
  Code2,
  Globe,
  Shield,
  Zap,
  Cloud,
  Layers,
  Sliders,
  CheckCircle2,
  HardDrive,
  Lock,
  Key,
  Columns,
  Users,
  Briefcase,
  Workflow,
  Repeat
};

interface SkillMapping {
  slug?: string; // Simple Icons brand slug
  color?: string; // Hex color for the SVG brand logo
  fallbackIcon?: string; // Lucide fallback
  fallbackClass?: string; // Styling class
}

const skillMap: Record<string, SkillMapping> = {
  "react.js": { slug: "react", color: "61DAFB" },
  "redux": { slug: "redux", color: "764ABC" },
  "context api": { fallbackIcon: "Cpu", fallbackClass: "text-amber-400" },
  "html": { slug: "html5", color: "E34F26" },
  "javascript": { slug: "javascript", color: "F7DF1E" },
  "tailwind css": { slug: "tailwindcss", color: "06B6D4" },
  "bootstrap": { slug: "bootstrap", color: "7952B3" },
  "chakra ui": { slug: "chakraui", color: "319795" },
  "css": { slug: "css3", color: "1572B6" },
  "node.js": { slug: "nodedotjs", color: "339933" },
  "express.js": { slug: "express", color: "FFFFFF" },
  "nest": { slug: "nestjs", color: "E0234E" },
  "mongodb": { slug: "mongodb", color: "47A248" },
  "postgresql": { slug: "postgresql", color: "4169E1" },
  "prisma": { slug: "prisma", color: "5A67D8" },
  "mongoose": { slug: "mongoose", color: "880000" },
  "mysql": { slug: "mysql", color: "4479A1" },
  "redis": { slug: "redis", color: "DC382D" },
  "wasabi": { slug: "wasabi", color: "00C425" },
  "jwt": { slug: "jsonwebtokens", color: "FFFFFF" },
  "rbac": { fallbackIcon: "Users", fallbackClass: "text-purple-400" },
  "git": { slug: "git", color: "F05032" },
  "github": { slug: "github", color: "FFFFFF" },
  "jira": { slug: "jira", color: "0052CC" },
  "zoho": { slug: "zoho", color: "E2574C" },
  "bullmq": { slug: "redis", color: "DC382D" },
  "socket": { slug: "socketdotio", color: "FFFFFF" },
  "agile": { fallbackIcon: "Workflow", fallbackClass: "text-teal-400" },
  "scrum": { fallbackIcon: "Repeat", fallbackClass: "text-emerald-400" }
};

function getLucideIcon(iconName: string, className: string = "h-4.5 w-4.5") {
  const IconComponent = lucideIcons[iconName];
  if (IconComponent) {
    return <IconComponent className={className} />;
  }
  return <CheckCircle2 className={className} />;
}

function getCategoryIcon(name: string) {
  switch (name) {
    case "Monitor": return getLucideIcon(name, "h-5 w-5 text-indigo-400");
    case "Server": return getLucideIcon(name, "h-5 w-5 text-purple-400");
    case "Database": return getLucideIcon(name, "h-5 w-5 text-emerald-400");
    case "HardDrive": return getLucideIcon(name, "h-5 w-5 text-orange-400");
    case "Lock": return getLucideIcon(name, "h-5 w-5 text-red-400");
    case "Settings": return getLucideIcon(name, "h-5 w-5 text-pink-400");
    case "Workflow": return getLucideIcon(name, "h-5 w-5 text-teal-400");
    default: return getLucideIcon(name, "h-5 w-5 text-slate-400");
  }
}

function getSkillIconElement(name: string, slug?: string, color?: string, image?: string) {
  // Priority 1: Uploaded custom icon/image
  if (image) {
    return <img src={image} alt={name} className="h-5 w-5 object-contain" />;
  }

  // Priority 2: Simple Icons CDN by slug
  if (slug) {
    return (
      <img
        src={`https://cdn.simpleicons.org/${slug}/${color || 'FFFFFF'}`}
        alt={name}
        className="h-5 w-5 object-contain"
      />
    );
  }

  const lower = name.toLowerCase();

  // Priority 3: Substring match in static lookup table
  const matchKey = Object.keys(skillMap).find(key => lower.includes(key));

  if (matchKey) {
    const mapping = skillMap[matchKey];
    if (mapping.slug) {
      return (
        <img
          src={`https://cdn.simpleicons.org/${mapping.slug}/${mapping.color}`}
          alt={name}
          className="h-5 w-5 object-contain"
        />
      );
    } else if (mapping.fallbackIcon) {
      return getLucideIcon(mapping.fallbackIcon, `h-5 w-5 ${mapping.fallbackClass}`);
    }
  }

  // Priority 4: Dynamic brand fallback attempts
  if (lower.includes("react")) return <img src="https://cdn.simpleicons.org/react/61DAFB" alt="React" className="h-5 w-5 object-contain" />;
  if (lower.includes("next")) return <img src="https://cdn.simpleicons.org/nextdotjs/FFFFFF" alt="Next.js" className="h-5 w-5 object-contain" />;
  if (lower.includes("node")) return <img src="https://cdn.simpleicons.org/nodedotjs/339933" alt="Node.js" className="h-5 w-5 object-contain" />;
  if (lower.includes("express")) return <img src="https://cdn.simpleicons.org/express/FFFFFF" alt="Express" className="h-5 w-5 object-contain" />;
  if (lower.includes("mongodb")) return <img src="https://cdn.simpleicons.org/mongodb/47A248" alt="MongoDB" className="h-5 w-5 object-contain" />;

  // Priority 5: Lucide icon fallback
  return getLucideIcon("CheckCircle2", "h-5 w-5 text-slate-400");
}

export default function Skills() {
  const { portfolioData } = usePortfolio();
  const [hoveredCategory, setHoveredCategory] = useState<number | null>(null);

  const skillCategories = (portfolioData.skills || []).map(cat => ({
    title: cat.title,
    icon: getCategoryIcon(cat.iconName),
    color: cat.color,
    skills: (cat.items || []).filter(Boolean).map(item => ({
      name: item.name,
      icon: getSkillIconElement(item.name, item.slug, item.color, (item as any).image)
    }))
  }));

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  } as const;

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, type: "spring" as const, stiffness: 100 } },
  };

  return (
    <section id="skills" className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[20%] right-[-10%] w-[30rem] h-[30rem] rounded-full bg-indigo-500/5 blur-[120px]" />
        <div className="absolute bottom-[20%] left-[-10%] w-[30rem] h-[30rem] rounded-full bg-emerald-500/5 blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
            My Tech Stack
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Specialized in building full-stack web applications
          </h3>
          <div className="w-12 h-1 bg-gradient-to-r from-primary to-secondary mx-auto mt-4 rounded-full" />
          <p className="mt-4 text-slate-400 text-base sm:text-lg">
            I craft responsive interfaces and high-performance server backends using modern languages and frameworks.
          </p>
        </div>

        {/* Skills Cards Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {skillCategories.map((category, catIdx) => (
            <motion.div
              key={category.title}
              variants={cardVariants}
              onMouseEnter={() => setHoveredCategory(catIdx)}
              onMouseLeave={() => setHoveredCategory(null)}
              className={`group glass p-6 sm:p-8 rounded-3xl border border-white/5 transition-all duration-300 ${category.color} hover:bg-slate-950/70 hover:shadow-2xl ${hoveredCategory !== null && hoveredCategory !== catIdx ? 'opacity-45 scale-[0.99]' : ''}`}
            >
              {/* Category Header */}
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-3.5">
                  <div className="p-3 bg-white/5 rounded-2xl border border-white/5 group-hover:bg-white/10 transition-colors">
                    {category.icon}
                  </div>
                  <h4 className="text-lg font-bold text-white group-hover:text-primary transition-colors">
                    {category.title}
                  </h4>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
              </div>

              {/* Skills List in grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {category.skills.map((skill) => (
                  <div
                    key={skill.name}
                    className="flex items-center space-x-3 p-3 rounded-2xl bg-white/5 border border-white/5 hover:border-primary/20 hover:bg-slate-950/50 hover:shadow-md transition-all duration-305 group/skill"
                  >
                    <div className="p-2 bg-white/5 rounded-xl border border-white/5 group-hover/skill:bg-white/10 transition-colors flex-shrink-0 flex items-center justify-center">
                      {skill.icon}
                    </div>
                    <span className="text-slate-350 font-medium text-xs sm:text-sm group-hover/skill:text-white transition-colors">
                      {skill.name}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
