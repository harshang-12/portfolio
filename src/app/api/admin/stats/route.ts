import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { dbConnect } from "@/lib/mongodb";
import Skill from "@/models/Skill";
import SkillCategory from "@/models/SkillCategory";
import Experience from "@/models/Experience";
import Project from "@/models/Project";
import Roadmap from "@/models/Roadmap";
import ContactQuery from "@/models/ContactQuery";
import { getErrorMessage } from "@/lib/error";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    if (!token || !verifyToken(token)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const [skills, categories, experience, projects, roadmap, queries] = await Promise.all([
      Skill.countDocuments(),
      SkillCategory.countDocuments(),
      Experience.countDocuments(),
      Project.countDocuments(),
      Roadmap.countDocuments(),
      ContactQuery.countDocuments(),
    ]);

    return NextResponse.json({
      skills,
      categories,
      experience,
      projects,
      roadmap,
      queries,
    });
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}
