import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import SkillCategory from "@/models/SkillCategory";
import "@/models/Skill";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";

async function checkAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  return token && verifyToken(token);
}

// GET /api/categories?page=1&limit=10
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    await dbConnect();

    const [total, categories] = await Promise.all([
      SkillCategory.countDocuments(),
      SkillCategory.find()
        .populate("skills", "name image slug color iconName")
        .sort({ title: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
    ]);

    return NextResponse.json({ categories, total, page, limit, pages: Math.ceil(total / limit) });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST /api/categories
export async function POST(request: Request) {
  if (!await checkAuth()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await dbConnect();
    const body = await request.json();
    const category = await SkillCategory.create(body);
    const populated = await SkillCategory.findById(category._id).populate("skills", "name image slug color iconName");
    return NextResponse.json(populated, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
