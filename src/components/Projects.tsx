"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ExternalLink, Tag, FolderKanban } from "lucide-react";
import { GithubIcon } from "./SocialIcons";
import { motion, AnimatePresence } from "framer-motion";
import { usePortfolio } from "@/context/PortfolioContext";

interface ProjectItem {
  title: string;
  category: string;
  categoryLabel: string;
  image: string;
  description: string;
  tech: { _id: string; name: string }[];
  liveUrl: string;
  githubUrl: string;
}

export default function Projects() {
  const { portfolioData } = usePortfolio();
  const projectsData = (portfolioData.projects || []) as ProjectItem[];
  const [filter, setFilter] = useState<"all" | "mern" | "nextjs" | "desktop">("all");
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const filteredProjects = projectsData.filter(project => {
    if (filter === "all") return true;
    return project.category === filter;
  });

  return (
    <section id="projects" className="py-24 relative overflow-hidden bg-slate-950/40">
      {/* Decorative Glow */}
      <div className="absolute top-[20%] left-[-10%] w-[35rem] h-[35rem] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[35rem] h-[35rem] rounded-full bg-secondary/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
            My Portfolio
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Recent Projects & Creations
          </h3>
          <div className="w-12 h-1 bg-gradient-to-r from-primary to-secondary mx-auto mt-4 rounded-full" />
          <p className="mt-4 text-slate-400 text-base sm:text-lg">
            A curated showcase of applications built with frontend reactivity and backend scalability.
          </p>
        </div>

        {/* Filter Navigation */}
        <div className="flex justify-center mb-12">
          <div className="flex p-1.5 rounded-2xl bg-slate-900 border border-white/5 space-x-1 sm:space-x-2">
            {[
              { id: "all", label: "All Projects" },
              { id: "mern", label: "MERN Stack" },
              { id: "nextjs", label: "Next.js" },
              { id: "desktop", label: "Desktop/ERP" }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id as typeof filter)}
                className={`relative px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all duration-300 ${
                  filter === tab.id
                    ? "text-white bg-white/10 shadow-sm"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Cards Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => (
              <motion.div
                layout
                key={project.title}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="group glass rounded-3xl border border-white/5 overflow-hidden flex flex-col hover:border-primary/20 hover:bg-slate-950/70 hover:shadow-2xl transition-all duration-300"
              >
                {/* Project Image */}
                <div className="relative w-full aspect-video overflow-hidden bg-slate-950 border-b border-white/5 flex items-center justify-center">
                  {project.image && !brokenImages[project.title] ? (
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      unoptimized
                      onError={() => setBrokenImages((prev) => ({ ...prev, [project.title]: true }))}
                      className="object-cover transition-transform duration-500 group-hover:scale-105 opacity-85 group-hover:opacity-100"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950/30 flex items-center justify-center">
                      <FolderKanban className="h-10 w-10 text-slate-700" />
                    </div>
                  )}
                  {/* Category tag overlaid */}
                  <span className="absolute top-4 left-4 inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-950/80 border border-white/10 text-[10px] font-bold uppercase tracking-wider text-slate-300 backdrop-blur-md">
                    <Tag className="h-3 w-3 text-primary" />
                    <span>{project.categoryLabel}</span>
                  </span>
                </div>

                {/* Project Content */}
                <div className="p-6 flex flex-col flex-1 justify-between">
                  <div>
                    <h4 className="text-xl font-bold text-white group-hover:text-primary transition-colors duration-200">
                      {project.title}
                    </h4>
                    <p className="mt-3.5 text-sm text-slate-400 leading-relaxed">
                      {project.description}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {(project.tech || []).filter(Boolean).map(t => (
                        <span
                          key={t._id}
                          className="px-2 py-0.5 rounded text-[10px] font-semibold bg-white/5 border border-white/5 text-slate-300"
                        >
                          {t.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Links footer */}
                  <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between">
                    {project.githubUrl && project.githubUrl !== "#" ? (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
                      >
                        <GithubIcon className="h-4 w-4" />
                        <span>Code Repository</span>
                      </a>
                    ) : (
                      <span className="text-xs font-medium text-slate-600">Private Repository</span>
                    )}
                    {project.liveUrl && project.liveUrl !== "#" ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1.5 text-xs font-semibold text-primary hover:text-white transition-colors"
                      >
                        <span>Live Website</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="text-xs font-medium text-slate-600">GitHub Only</span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
