"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { ArrowRight, Download, Zap, User } from "lucide-react";
import { motion } from "framer-motion";
import { usePortfolio } from "@/context/PortfolioContext";

export default function Hero() {
  const { portfolioData } = usePortfolio();
  const profileImage = portfolioData.personalInfo?.profileImage || "";
  const resumeUrl = portfolioData.personalInfo?.resumeUrl || "";
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [profileImage]);
  const titles = useMemo(
    () =>
      portfolioData.personalInfo?.titles?.length
        ? portfolioData.personalInfo.titles
        : [portfolioData.personalInfo?.role || "Full Stack Developer"],
    [portfolioData.personalInfo?.titles, portfolioData.personalInfo?.role]
  );
  const [titleIndex, setTitleIndex] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingSpeed, setTypingSpeed] = useState(100);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    const currentFullText = titles[titleIndex % titles.length] || "";

    const handleTyping = () => {
      if (!isDeleting) {
        setDisplayText(currentFullText.substring(0, displayText.length + 1));
        if (displayText === currentFullText) {
          timer = setTimeout(() => setIsDeleting(true), 1500);
          return;
        }
      } else {
        setDisplayText(currentFullText.substring(0, displayText.length - 1));
        if (displayText === "") {
          setIsDeleting(false);
          setTitleIndex((prev) => (prev + 1) % titles.length);
          setTypingSpeed(100);
          return;
        }
      }

      setTypingSpeed(isDeleting ? 40 : 80);
      timer = setTimeout(handleTyping, typingSpeed);
    };

    timer = setTimeout(handleTyping, typingSpeed);
    return () => clearTimeout(timer);
  }, [displayText, isDeleting, titleIndex, typingSpeed, titles]);

  return (
    <section id="home" className="relative min-h-screen flex items-center pt-28 pb-20 overflow-hidden">
      {/* Background Animated Blobs */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[10%] left-[10%] w-[35rem] h-[35rem] rounded-full bg-primary/10 blur-[130px] animate-glow-indigo" />
        <div className="absolute bottom-[10%] right-[10%] w-[35rem] h-[35rem] rounded-full bg-secondary/10 blur-[130px] animate-glow-purple" />
        <div className="absolute top-[35%] left-[35%] w-[35rem] h-[35rem] rounded-full bg-accent/5 blur-[120px] animate-glow-emerald" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center py-12">
          {/* Text Content */}
          <div className="lg:col-span-7 flex flex-col justify-center text-center lg:text-left">
            {/* Availability Badge */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center self-center lg:self-start space-x-2 px-3.5 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-semibold uppercase tracking-wider mb-6"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Available for Freelance & Full-time</span>
            </motion.div>

            {/* Heading */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight text-white"
            >
              Hi, I&apos;m <span className="text-primary font-bold">{portfolioData.personalInfo.name}</span>
              <span className="block mt-2 min-h-[1.2em] bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-indigo-400">
                {displayText}
                <span className="animate-pulse text-indigo-400">|</span>
              </span>
            </motion.h1>

            {/* Bio description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-6 text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed"
            >
              {portfolioData.personalInfo.bio}
            </motion.p>



            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-10 flex flex-col sm:flex-row justify-center lg:justify-start gap-4 items-center"
            >
              <a
                href="#projects"
                className="group w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-primary to-secondary hover:from-primary/95 hover:to-secondary/95 text-white font-semibold text-sm transition-all hover:shadow-lg hover:shadow-primary/20"
              >
                <span>View My Work</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </a>
              <a
                href="#contact"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white font-semibold text-sm transition-all"
              >
                <span>Get In Touch</span>
              </a>
              {resumeUrl && (
                <a
                  href="/api/resume"
                  download={`${(portfolioData.personalInfo?.name || "Resume").replace(/\s+/g, "_")}_Resume.pdf`}
                  className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl text-slate-400 hover:text-white transition-colors text-sm font-semibold"
                >
                  <Download className="h-4 w-4" />
                  <span>Resume.pdf</span>
                </a>
              )}
            </motion.div>
          </div>

          {/* Graphical Representation (HarshangPassport.png) */}
          <div className="lg:col-span-5 flex justify-center items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
              className="relative w-full max-w-[340px] aspect-square rounded-full overflow-visible p-2 bg-gradient-to-tr from-primary/30 via-secondary/10 to-accent/30 shadow-2xl animate-float"
            >
              {/* Outer rotating glow effect */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary via-secondary to-accent opacity-20 blur-xl pointer-events-none" />

              <div className="relative w-full h-full rounded-full overflow-hidden border-2 border-white/10 bg-slate-950/80 flex items-center justify-center">
                {profileImage && !imgError ? (
                  <Image
                    src={profileImage}
                    alt={portfolioData.personalInfo.name || "Harshang Suthar"}
                    fill
                    sizes="(max-width: 768px) 100vw, 340px"
                    unoptimized
                    onError={() => setImgError(true)}
                    className="object-cover opacity-95 transition-transform duration-700 hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950/40 flex items-center justify-center">
                    <User className="h-24 w-24 text-indigo-400/50" />
                  </div>
                )}
              </div>

              {/* Floating badges near graphic */}
              <div className="absolute -top-2 -right-2 glass px-3.5 py-1.5 rounded-2xl border border-white/10 shadow-lg flex items-center space-x-2 bg-slate-900/90">
                <div className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-xs font-semibold text-white">MERN Active</span>
              </div>

              <div className="absolute -bottom-2 -left-2 glass px-3.5 py-1.5 rounded-2xl border border-white/10 shadow-lg flex items-center space-x-2 bg-slate-900/90">
                <span className="text-xs font-semibold text-white">{portfolioData.personalInfo.locationShort}</span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
