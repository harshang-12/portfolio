"use client";

import React, { useState } from "react";
import { Briefcase, Calendar, MapPin, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { usePortfolio } from "@/context/PortfolioContext";

interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  tags: { _id: string; name: string }[];
  description: string[];
}

export default function Experience() {
  const { portfolioData } = usePortfolio();
  const experiences = portfolioData.experience || [];
  const [expandedId, setExpandedId] = useState<string | null>("exp1");

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <section id="experience" className="py-24 relative overflow-hidden bg-slate-950/30">
      {/* Decorative Blur Accent */}
      <div className="absolute top-[30%] left-[10%] w-[35rem] h-[35rem] rounded-full bg-secondary/5 blur-[120px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-secondary mb-3">
            My Journey
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Professional Experience
          </h3>
          <div className="w-12 h-1 bg-gradient-to-r from-secondary to-primary mx-auto mt-4 rounded-full" />
          <p className="mt-4 text-slate-400 text-base sm:text-lg">
            A chronological timeline of my career as a full-stack software engineer.
          </p>
        </div>

        {/* Timeline Layout */}
        <div className="relative border-l-2 border-slate-800 ml-4 md:ml-12 pl-6 md:pl-10 space-y-12">
          {experiences.map((exp) => {
            const isExpanded = expandedId === exp.id;
            return (
              <div key={exp.id} className="relative">
                {/* Timeline node icon */}
                <span className="absolute -left-[38px] md:-left-[54px] top-1.5 flex items-center justify-center w-8 h-8 rounded-full bg-slate-900 border border-slate-700 text-slate-400 group hover:border-secondary hover:text-white transition-colors duration-300">
                  <Briefcase className="h-4 w-4" />
                </span>

                {/* Experience Card */}
                <div
                  className={`glass rounded-2xl border transition-all duration-300 overflow-hidden cursor-pointer ${
                    isExpanded
                      ? "border-secondary/30 bg-slate-950/80 shadow-lg shadow-secondary/5"
                      : "border-white/5 bg-slate-900/30 hover:border-white/10 hover:bg-slate-900/50"
                  }`}
                  onClick={() => toggleExpand(exp.id)}
                >
                  {/* Card Header (Always Visible) */}
                  <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h4 className="text-xl font-bold text-white flex flex-wrap items-center gap-2">
                        {exp.role}
                        <span className="text-sm font-semibold text-secondary">
                          @ {exp.company}
                        </span>
                      </h4>
                      <div className="mt-2 flex flex-wrap items-center gap-4 text-slate-400 text-xs font-medium">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {exp.period}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {exp.location}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-end">
                      {isExpanded ? (
                        <ChevronUp className="h-5 w-5 text-secondary" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-slate-400" />
                      )}
                    </div>
                  </div>

                  {/* Card Expanded Content */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="px-6 pb-6 pt-2 border-t border-white/5 bg-slate-950/20">
                          <div className="flex flex-wrap gap-2 mb-6">
                            {(exp.tags || []).filter(Boolean).map((tag) => (
                              <span
                                key={tag._id}
                                className="px-2.5 py-1 text-xs font-medium rounded-full bg-white/5 border border-white/5 text-slate-300"
                              >
                                {tag.name}
                              </span>
                            ))}
                          </div>

                          {/* Bullet Points */}
                          <ul className="space-y-3.5 list-disc pl-5 text-sm text-slate-400 leading-relaxed">
                            {(exp.description || []).map((bullet, bIdx) => (
                              <li key={bIdx} className="hover:text-slate-300 transition-colors">
                                {bullet}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
