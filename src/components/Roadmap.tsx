"use client";

import React, { useState } from "react";
import { CheckCircle2, Circle, Milestone, Flame, Terminal, HelpCircle, Layers } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { usePortfolio } from "@/context/PortfolioContext";

function getRoadmapIcon(iconName: string) {
  switch (iconName) {
    case "Terminal": return <Terminal className="h-5 w-5 text-emerald-400" />;
    case "Layers": return <Layers className="h-5 w-5 text-emerald-400" />;
    case "Flame": return <Flame className="h-5 w-5 text-emerald-400" />;
    case "CheckCircle2": return <CheckCircle2 className="h-5 w-5 text-emerald-400" />;
    case "Milestone": return <Milestone className="h-5 w-5 text-indigo-400" />;
    default: return <Milestone className="h-5 w-5" />;
  }
}

interface RoadmapStep {
  id: number;
  phase: string;
  title: string;
  status: "completed" | "current" | "upcoming";
  icon: React.ReactNode;
  summary: string;
  technologies: { _id: string; name: string }[];
  skillsAquired: string[];
}

export default function Roadmap() {
  const { portfolioData } = usePortfolio();
  const roadmapSteps: RoadmapStep[] = (portfolioData.roadmap || []).map(step => ({
    id: step.id,
    phase: step.phase,
    title: step.title,
    status: step.status as "completed" | "current" | "upcoming",
    icon: getRoadmapIcon(step.iconName),
    summary: step.summary,
    technologies: (step.technologies || []).filter(Boolean),
    skillsAquired: step.skillsAcquired || []
  }));
  const [activeStepId, setActiveStepId] = useState<number>(5);

  const activeStep = roadmapSteps.find(step => step.id === activeStepId) || roadmapSteps[0];
  if (!activeStep) return null;

  return (
    <section id="roadmap" className="py-24 relative overflow-hidden bg-slate-950/20">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[40%] right-[-10%] w-[35rem] h-[35rem] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute bottom-[10%] left-[-10%] w-[35rem] h-[35rem] rounded-full bg-accent/5 blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
            Career Growth
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            MERN Developer Roadmap
          </h3>
          <div className="w-12 h-1 bg-gradient-to-r from-primary to-secondary mx-auto mt-4 rounded-full" />
          <p className="mt-4 text-slate-400 text-base sm:text-lg">
            An interactive roadmap detailing the steps I have traversed and the concepts I am currently mastering. Click a phase to inspect its details.
          </p>
        </div>

        {/* Roadmap Interactive Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Timeline Nodes Selector */}
          <div className="lg:col-span-5 flex flex-col space-y-4">
            {roadmapSteps.map((step) => {
              const isActive = activeStepId === step.id;
              
              return (
                <button
                  key={step.id}
                  onClick={() => setActiveStepId(step.id)}
                  className={`text-left w-full p-4 sm:p-5 rounded-2xl border transition-all duration-300 flex items-start space-x-4 ${
                    isActive
                      ? "glass border-primary/30 bg-slate-950/80 shadow-md shadow-primary/5"
                      : "border-white/5 bg-slate-900/10 hover:bg-slate-900/30 hover:border-white/10"
                  }`}
                >
                  {/* Status Bullet */}
                  <div className="mt-1 flex-shrink-0">
                    {step.status === "completed" ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : step.status === "current" ? (
                      <div className="relative flex h-5 w-5 items-center justify-center">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary/40 opacity-75"></span>
                        <Circle className="relative h-4 w-4 text-primary fill-primary/30" />
                      </div>
                    ) : (
                      <Circle className="h-5 w-5 text-slate-600" />
                    )}
                  </div>

                  {/* Step Description */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                        step.status === "completed" 
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/15" 
                          : step.status === "current"
                          ? "bg-primary/10 text-primary border border-primary/15"
                          : "bg-slate-800 text-slate-400"
                      }`}>
                        {step.phase}
                      </span>
                      <span className="text-[10px] text-slate-500 font-semibold uppercase">
                        {step.status === "completed" ? "Completed" : step.status === "current" ? "In Progress" : "Planned"}
                      </span>
                    </div>
                    <h4 className={`text-base font-bold mt-1.5 transition-colors ${isActive ? "text-white" : "text-slate-300"}`}>
                      {step.title}
                    </h4>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Details Panel Viewport */}
          <div className="lg:col-span-7 h-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="glass border border-white/5 rounded-3xl p-6 sm:p-8 h-full bg-slate-950/40 hover:border-primary/10 transition-colors"
              >
                {/* Header info */}
                <div className="flex items-center space-x-4 mb-6">
                  <div className="p-3 bg-white/5 rounded-2xl border border-white/5">
                    {activeStep.icon}
                  </div>
                  <div>
                    <span className="text-xs text-primary font-bold uppercase tracking-wider">{activeStep.phase}</span>
                    <h3 className="text-xl sm:text-2xl font-bold text-white mt-0.5">{activeStep.title}</h3>
                  </div>
                </div>

                {/* Summary */}
                <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-6">
                  {activeStep.summary}
                </p>

                {/* Technologies */}
                <div className="mb-6">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Core Tech Stack</h4>
                  <div className="flex flex-wrap gap-2">
                    {activeStep.technologies.map(tech => (
                      <span
                        key={tech._id}
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-900 border border-slate-800 text-indigo-300"
                      >
                        {tech.name}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Key Skills Acquired */}
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Key Skills Acquired</h4>
                  <ul className="space-y-3.5">
                    {activeStep.skillsAquired.map((skill, idx) => (
                      <li key={idx} className="flex items-start space-x-2 text-sm text-slate-400">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

        </div>
      </div>
    </section>
  );
}
