import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import PersonalInfo from "@/models/PersonalInfo";
import Skill from "@/models/Skill";
import SkillCategory from "@/models/SkillCategory";
import Experience from "@/models/Experience";
import Roadmap from "@/models/Roadmap";
import Project from "@/models/Project";
import portfolioData from "@/data/portfolio.json";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";
import { getErrorMessage } from "@/lib/error";

interface PopulatedSkill {
  _id: string;
  name: string;
  iconName?: string;
  slug?: string;
  color?: string;
  image?: string;
}

interface RefItem {
  _id?: string;
}

function extractObjectIds(items?: RefItem[]): string[] {
  return (items || [])
    .map((item) => item?._id)
    .filter((id): id is string => Boolean(id && /^[0-9a-fA-F]{24}$/.test(id)));
}

const skillMap: Record<string, { slug: string; color: string }> = {
  "react.js": { slug: "react", color: "61DAFB" },
  "redux": { slug: "redux", color: "764ABC" },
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
  "mysql": { slug: "mysql", color: "4479A1" },
  "redis": { slug: "redis", color: "DC382D" },
  "wasabi (s3)": { slug: "wasabi", color: "00C425" },
  "jwt auth": { slug: "jsonwebtokens", color: "FFFFFF" },
  "git": { slug: "git", color: "F05032" },
  "github": { slug: "github", color: "FFFFFF" },
  "jira": { slug: "jira", color: "0052CC" },
  "zoho": { slug: "zoho", color: "E2574C" },
  "bullmq": { slug: "redis", color: "DC382D" },
  "socket": { slug: "socketdotio", color: "FFFFFF" }
};

export async function GET() {
  try {
    await dbConnect();
    
    let info = await PersonalInfo.findOne();
    
    // Auto-seed all collections relationally if PersonalInfo is empty
    if (!info) {
      console.log("No personal information found. Auto-seeding database relationally...");
      
      // Clean previous documents to prevent duplicates
      await Promise.all([
        PersonalInfo.deleteMany({}),
        Skill.deleteMany({}),
        SkillCategory.deleteMany({}),
        Experience.deleteMany({}),
        Roadmap.deleteMany({}),
        Project.deleteMany({})
      ]);

      info = await PersonalInfo.create({
        ...portfolioData.personalInfo,
        services: portfolioData.services,
        softSkills: portfolioData.softSkills,
        languages: portfolioData.languages,
        interests: portfolioData.interests,
        education: portfolioData.education
      });

      // Seed Skill lookup documents
      const seededSkills = new Map<string, { _id: unknown }>();
      for (const cat of portfolioData.skills) {
        for (const item of cat.items) {
          const nameLower = item.name.toLowerCase();
          if (!seededSkills.has(nameLower)) {
            const matchKey = Object.keys(skillMap).find(k => nameLower.includes(k));
            const meta = matchKey ? skillMap[matchKey] : { slug: "", color: "" };
            const doc = await Skill.create({
              name: item.name,
              iconName: item.iconName || "Layers",
              slug: meta.slug,
              color: meta.color
            });
            seededSkills.set(nameLower, doc);
          }
        }
      }

      // Seed Skill Categories
      for (const cat of portfolioData.skills) {
        const skillIds = cat.items.map(item => {
          const doc = seededSkills.get(item.name.toLowerCase());
          return doc ? doc._id : null;
        }).filter(Boolean);

        await SkillCategory.create({
          title: cat.title,
          iconName: cat.iconName,
          color: cat.color,
          skills: skillIds
        });
      }

      // Seed Experience
      for (const exp of portfolioData.experience) {
        const skillIds = exp.tags.map((tag: string) => {
          const doc = seededSkills.get(tag.toLowerCase());
          return doc ? doc._id : null;
        }).filter(Boolean);

        await Experience.create({
          id: exp.id,
          role: exp.role,
          company: exp.company,
          location: exp.location,
          period: exp.period,
          tags: skillIds,
          description: exp.description
        });
      }

      // Seed Roadmap
      for (const rm of portfolioData.roadmap) {
        const skillIds = rm.technologies.map((t: string) => {
          const doc = seededSkills.get(t.toLowerCase());
          return doc ? doc._id : null;
        }).filter(Boolean);

        await Roadmap.create({
          id: rm.id,
          phase: rm.phase,
          title: rm.title,
          status: rm.status,
          iconName: rm.iconName,
          summary: rm.summary,
          technologies: skillIds,
          skillsAcquired: rm.skillsAcquired
        });
      }

      // Seed Projects
      for (const p of portfolioData.projects) {
        const skillIds = p.tech.map((t: string) => {
          const doc = seededSkills.get(t.toLowerCase());
          return doc ? doc._id : null;
        }).filter(Boolean);

        await Project.create({
          title: p.title,
          category: p.category,
          categoryLabel: p.categoryLabel,
          image: p.image,
          description: p.description,
          tech: skillIds,
          liveUrl: p.liveUrl,
          githubUrl: p.githubUrl
        });
      }
    }

    const [skillsMaster, skillCategories, experience, roadmap, projects] = await Promise.all([
      Skill.find().sort({ name: 1 }),
      SkillCategory.find().populate("skills"),
      Experience.find().populate("tags"),
      Roadmap.find().populate("technologies"),
      Project.find().populate("tech")
    ]);

    // Format structure to preserve shapes for frontend templates
    const responseData = {
      personalInfo: {
        name: info.name,
        role: info.role,
        titles: info.titles || [],
        location: info.location,
        locationShort: info.locationShort,
        experienceYears: info.experienceYears,
        email: info.email,
        phone: info.phone,
        linkedin: info.linkedin,
        github: info.github,
        profileImage: info.profileImage || "",
        resumeUrl: info.resumeUrl || "",
        bio: info.bio,
        aboutMe: info.aboutMe || []
      },
      services: info.services || [],
      softSkills: info.softSkills || [],
      languages: info.languages || [],
      interests: info.interests || [],
      education: info.education || [],
      skillsMaster: skillsMaster.map(s => ({
        _id: s._id,
        name: s.name,
        iconName: s.iconName,
        slug: s.slug,
        color: s.color,
        image: s.image
      })),
      skills: skillCategories.map(cat => ({
        _id: cat._id,
        title: cat.title,
        iconName: cat.iconName,
        color: cat.color,
        items: ((cat.skills as PopulatedSkill[]) || []).filter(Boolean).map(s => ({
          _id: s._id,
          name: s.name,
          iconName: s.iconName,
          slug: s.slug,
          color: s.color,
          image: s.image
        }))
      })),
      experience: experience.map(exp => ({
        _id: exp._id,
        id: exp.id,
        role: exp.role,
        company: exp.company,
        location: exp.location,
        period: exp.period,
        tags: ((exp.tags as PopulatedSkill[]) || []).filter(Boolean).map(t => ({ _id: t._id, name: t.name })),
        description: exp.description || []
      })),
      roadmap: roadmap.map(rm => ({
        _id: rm._id,
        id: rm.id,
        phase: rm.phase,
        title: rm.title,
        status: rm.status,
        iconName: rm.iconName,
        summary: rm.summary,
        technologies: ((rm.technologies as PopulatedSkill[]) || []).filter(Boolean).map(t => ({ _id: t._id, name: t.name })),
        skillsAcquired: rm.skillsAcquired || []
      })),
      projects: projects.map(p => ({
        _id: p._id,
        title: p.title,
        category: p.category,
        categoryLabel: p.categoryLabel,
        image: p.image,
        description: p.description,
        tech: ((p.tech as PopulatedSkill[]) || []).filter(Boolean).map(t => ({ _id: t._id, name: t.name })),
        liveUrl: p.liveUrl,
        githubUrl: p.githubUrl
      }))
    };

    return NextResponse.json(responseData);
  } catch (error: unknown) {
    console.warn("Database connection failed. Falling back to static JSON structure:", getErrorMessage(error));
    // Standard mock structure matching dynamic schema shape
    const mockData = {
      ...portfolioData,
      skillsMaster: [],
      skills: portfolioData.skills.map((c, i) => ({
        _id: `cat-${i}`,
        title: c.title,
        iconName: c.iconName,
        color: c.color,
        items: c.items.map((it, j) => ({ _id: `it-${i}-${j}`, name: it.name, iconName: it.iconName, slug: "", color: "" }))
      })),
      experience: portfolioData.experience.map((e) => ({
        ...e,
        tags: e.tags.map((t, idx) => ({ _id: `t-${idx}`, name: t }))
      })),
      roadmap: portfolioData.roadmap.map((r) => ({
        ...r,
        technologies: r.technologies.map((t, idx) => ({ _id: `rm-${idx}`, name: t }))
      })),
      projects: portfolioData.projects.map((p) => ({
        ...p,
        tech: p.tech.map((t, idx) => ({ _id: `p-${idx}`, name: t }))
      }))
    };
    return NextResponse.json(mockData);
  }
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    if (!token || !verifyToken(token)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const body = await request.json();

    // 1. Sync lookup Skills master list first
    if (body.skillsMaster) {
      const activeIds: string[] = [];
      for (const s of body.skillsMaster) {
        if (s._id && s._id.match(/^[0-9a-fA-F]{24}$/)) {
          await Skill.findByIdAndUpdate(s._id, {
            name: s.name,
            iconName: s.iconName,
            slug: s.slug,
            color: s.color
          });
          activeIds.push(s._id);
        } else {
          const doc = await Skill.create({
            name: s.name,
            iconName: s.iconName,
            slug: s.slug,
            color: s.color
          });
          activeIds.push(doc._id.toString());
        }
      }
      // Remove deleted lookup skills
      await Skill.deleteMany({ _id: { $nin: activeIds } });
    }

    // 2. Update PersonalInfo
    const info = await PersonalInfo.findOne();
    const infoPayload = {
      ...body.personalInfo,
      services: body.services,
      softSkills: body.softSkills,
      languages: body.languages,
      interests: body.interests,
      education: body.education
    };
    if (info) {
      await PersonalInfo.findByIdAndUpdate(info._id, infoPayload);
    } else {
      await PersonalInfo.create(infoPayload);
    }

    // 3. Save categories containing references
    if (body.skills) {
      await SkillCategory.deleteMany({});
      for (const cat of body.skills) {
        await SkillCategory.create({
          title: cat.title,
          iconName: cat.iconName,
          color: cat.color,
          skills: extractObjectIds(cat.items)
        });
      }
    }

    // 4. Save Experiences containing references
    if (body.experience) {
      await Experience.deleteMany({});
      for (const exp of body.experience) {
        await Experience.create({
          id: exp.id,
          role: exp.role,
          company: exp.company,
          location: exp.location,
          period: exp.period,
          tags: extractObjectIds(exp.tags),
          description: exp.description
        });
      }
    }

    // 5. Save Roadmap containing references
    if (body.roadmap) {
      await Roadmap.deleteMany({});
      for (const rm of body.roadmap) {
        await Roadmap.create({
          id: rm.id,
          phase: rm.phase,
          title: rm.title,
          status: rm.status,
          iconName: rm.iconName,
          summary: rm.summary,
          technologies: extractObjectIds(rm.technologies),
          skillsAcquired: rm.skillsAcquired
        });
      }
    }

    // 6. Save Projects containing references
    if (body.projects) {
      await Project.deleteMany({});
      for (const p of body.projects) {
        await Project.create({
          title: p.title,
          category: p.category,
          categoryLabel: p.categoryLabel,
          image: p.image,
          description: p.description,
          tech: extractObjectIds(p.tech),
          liveUrl: p.liveUrl,
          githubUrl: p.githubUrl
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}
