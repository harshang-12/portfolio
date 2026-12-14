"use client";

import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Experience from "@/components/Experience";
import Roadmap from "@/components/Roadmap";
import Projects from "@/components/Projects";
import Contact from "@/components/Contact";
import { Code2 } from "lucide-react";
import { PortfolioProvider, usePortfolio } from "@/context/PortfolioContext";

function MainContent() {
  const { portfolioData } = usePortfolio();

  return (
    <div className="relative min-h-screen bg-[#030303]">
      {/* Navigation */}
      <Navbar />

      {/* Main Sections */}
      <main>
        <Hero />
        <About />
        <Skills />
        <Experience />
        <Roadmap />
        <Projects />
        <Contact />
      </main>

      {/* Footer */}
      <footer className="glass border-t border-white/5 py-12 bg-slate-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <div className="bg-gradient-to-tr from-primary to-secondary p-1.5 rounded-lg text-white">
                <Code2 className="h-4.5 w-4.5" />
              </div>
              <span className="text-base font-bold text-white tracking-wider">
                {portfolioData.personalInfo.name}
              </span>
            </div>

            {/* Copyright */}
            <p className="text-xs text-slate-500 font-medium">
              &copy; {new Date().getFullYear()} MERN Developer. All rights reserved.
            </p>

            {/* Built with love info */}
            <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
              Built with Next.js, Framer Motion & Tailwind
            </p>

          </div>
        </div>
      </footer>
    </div>
  );
}

export default function Home() {
  return (
    <PortfolioProvider>
      <MainContent />
    </PortfolioProvider>
  );
}
