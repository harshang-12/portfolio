"use client";

import React from "react";
import { GraduationCap, Briefcase, Heart, Globe, Award, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { usePortfolio } from "@/context/PortfolioContext";

export default function About() {
  const { portfolioData } = usePortfolio();
  const services = portfolioData.services || [];
  const softSkills = portfolioData.softSkills || [];
  const languages = portfolioData.languages || [];
  const interests = portfolioData.interests || [];
  const aboutMe = portfolioData.personalInfo?.aboutMe || [];
  const education = portfolioData.education || [];
  return (
    <section id="about" className="py-24 relative overflow-hidden bg-slate-950/20">
      {/* Decorative glows */}
      <div className="absolute top-[20%] right-[-10%] w-[35rem] h-[35rem] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[20%] left-[-10%] w-[35rem] h-[35rem] rounded-full bg-secondary/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-secondary mb-3">
            About Me
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            {portfolioData.personalInfo.name}
          </h3>
          <div className="w-12 h-1 bg-gradient-to-r from-secondary to-primary mx-auto mt-4 rounded-full" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Info */}
          <div className="lg:col-span-7 space-y-8">
            <div className="glass p-6 sm:p-8 rounded-3xl border border-white/5 bg-slate-950/40">
              <h4 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Who I Am
              </h4>
              <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
                {aboutMe[0]}
              </p>
              <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
                {aboutMe[1]}
              </p>
            </div>

            {/* Services Grid */}
            <div className="glass p-6 sm:p-8 rounded-3xl border border-white/5 bg-slate-950/40">
              <h4 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-secondary" />
                Services I Offer
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {services.map((service, index) => (
                  <div
                    key={service}
                    className="flex items-center space-x-3 p-3 rounded-2xl bg-white/5 border border-white/5 text-sm text-slate-300 font-medium hover:border-secondary/20 hover:bg-slate-950/60 transition-all duration-300"
                  >
                    <div className="h-1.5 w-1.5 rounded-full bg-secondary" />
                    <span>{service}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Education & Personal Info */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* Education Card */}
            <div className="glass p-6 sm:p-8 rounded-3xl border border-white/5 bg-slate-950/40">
              <h4 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                Education
              </h4>
              <div className="space-y-6">
                {education.map((edu, index) => (
                  <div key={index} className="relative pl-4 border-l-2 border-primary/20">
                    <div className="absolute -left-[6px] top-1.5 h-[10px] w-[10px] rounded-full bg-primary" />
                    <h5 className="text-base font-bold text-white leading-tight">{edu.degree}</h5>
                    <p className="text-sm font-semibold text-primary mt-1">{edu.school}</p>
                    <p className="text-xs text-slate-500 font-medium mt-1">{edu.location}</p>
                    <p className="text-xs text-slate-400 font-medium mt-2 bg-white/5 inline-block px-2 py-0.5 rounded border border-white/5">
                      Graduation Year: {edu.graduationYear}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="glass p-6 sm:p-8 rounded-3xl border border-white/5 bg-slate-950/40 space-y-6">
              
              {/* Soft Skills */}
              <div>
                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Soft Skills</h5>
                <div className="flex flex-wrap gap-2">
                  {softSkills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-900 border border-slate-800 text-slate-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Languages */}
              <div>
                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-primary" />
                  Languages
                </h5>
                <div className="flex flex-wrap gap-3">
                  {languages.map((lang) => (
                    <span key={lang} className="text-sm font-bold text-white">
                      {lang}
                    </span>
                  ))}
                </div>
              </div>

              {/* Interests */}
              <div>
                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <Heart className="h-3.5 w-3.5 text-secondary" />
                  Interests
                </h5>
                <div className="flex flex-wrap gap-2">
                  {interests.map((interest) => (
                    <span
                      key={interest}
                      className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white/5 border border-white/5 text-slate-400"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
