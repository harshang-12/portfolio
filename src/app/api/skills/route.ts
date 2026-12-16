import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Skill from "@/models/Skill";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";
import { getErrorMessage } from "@/lib/error";

async function checkAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  return token && verifyToken(token);
}

// GET /api/skills?page=1&limit=10&search=react
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "100");
    const search = searchParams.get("search") || "";

    await dbConnect();

    const query = search
      ? { name: { $regex: search, $options: "i" } }
      : {};

    const [total, skills] = await Promise.all([
      Skill.countDocuments(query),
      Skill.find(query)
        .sort({ name: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
    ]);

    return NextResponse.json({ skills, total, page, limit, pages: Math.ceil(total / limit) });
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}

// POST /api/skills - create new skill
export async function POST(request: Request) {
  if (!await checkAuth()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await dbConnect();
    const body = await request.json();
    const skill = await Skill.create(body);
    return NextResponse.json(skill, { status: 201 });
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 400 });
  }
}
