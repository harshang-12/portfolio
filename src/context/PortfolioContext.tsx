"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import defaultData from "@/data/portfolio.json";

export interface SkillMaster {
  _id: string;
  name: string;
  iconName: string;
  slug?: string;
  color?: string;
  image?: string;
}

export interface SkillItem {
  _id?: string;
  name: string;
  iconName: string;
  slug?: string;
  color?: string;
  image?: string;
}

export interface SkillCategoryType {
  _id?: string;
  title: string;
  iconName: string;
  color: string;
  items: SkillItem[];
}

export interface EducationItem {
  _id?: string;
  degree: string;
  school: string;
  location: string;
  graduationYear: string;
}

export interface PersonalInfoType {
  name: string;
  role: string;
  titles: string[];
  location: string;
  locationShort: string;
  experienceYears: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  profileImage?: string;
  resumeUrl?: string;
  bio: string;
  aboutMe: string[];
}

export interface ExperienceItemType {
  _id?: string;
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  tags: { _id: string; name: string }[];
  description: string[];
}

export interface RoadmapStepType {
  _id?: string;
  id: number;
  phase: string;
  title: string;
  status: "completed" | "current" | "upcoming";
  iconName: string;
  summary: string;
  technologies: { _id: string; name: string }[];
  skillsAcquired: string[];
}

export interface ProjectItemType {
  _id?: string;
  title: string;
  category: string;
  categoryLabel: string;
  image: string;
  description: string;
  tech: { _id: string; name: string }[];
  liveUrl: string;
  githubUrl: string;
}

export interface PortfolioDataType {
  personalInfo: PersonalInfoType;
  services: string[];
  softSkills: string[];
  languages: string[];
  interests: string[];
  education: EducationItem[];
  skillsMaster: SkillMaster[];
  skills: SkillCategoryType[];
  experience: ExperienceItemType[];
  roadmap: RoadmapStepType[];
  projects: ProjectItemType[];
}

// Map static json to fit the populated types initially
const initialPortfolioState: PortfolioDataType = {
  ...defaultData,
  skillsMaster: [],
  skills: defaultData.skills.map((c, i) => ({
    _id: `cat-${i}`,
    title: c.title,
    iconName: c.iconName,
    color: c.color,
    items: c.items.map((it, j) => ({ _id: `it-${i}-${j}`, name: it.name, iconName: it.iconName, slug: "", color: "" }))
  })),
  experience: defaultData.experience.map((e) => ({
    ...e,
    tags: e.tags.map((t, idx) => ({ _id: `t-${idx}`, name: t }))
  })),
  roadmap: defaultData.roadmap.map((r) => ({
    ...r,
    status: r.status as "completed" | "current" | "upcoming",
    technologies: r.technologies.map((t, idx) => ({ _id: `rm-${idx}`, name: t }))
  })),
  projects: defaultData.projects.map((p) => ({
    ...p,
    tech: p.tech.map((t, idx) => ({ _id: `p-${idx}`, name: t }))
  }))
};

interface PortfolioContextType {
  portfolioData: PortfolioDataType;
  loading: boolean;
  refreshData: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PortfolioDataType>(initialPortfolioState);
  const [loading, setLoading] = useState(true);

  const fetchPortfolio = async () => {
    try {
      const res = await fetch("/api/portfolio");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.warn("Failed to fetch dynamic portfolio, using local fallback:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();
  }, []);

  return (
    <PortfolioContext.Provider value={{ portfolioData: data, loading, refreshData: fetchPortfolio }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error("usePortfolio must be used within a PortfolioProvider");
  }
  return context;
}
