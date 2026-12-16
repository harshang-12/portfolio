import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Project from "@/models/Project";
import "@/models/Skill";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";
import { promises as fs } from "fs";
import path from "path";
import { getErrorMessage } from "@/lib/error";

async function checkAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  return token && verifyToken(token);
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await dbConnect();
    const item = await Project.findById(id).populate("tech", "name image slug color iconName");
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(item);
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await checkAuth()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { id } = await params;
    await dbConnect();
    const body = await request.json();
    const item = await Project.findByIdAndUpdate(id, body, { new: true, runValidators: true })
      .populate("tech", "name image slug color iconName");
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(item);
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await checkAuth()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { id } = await params;
    await dbConnect();
    const item = await Project.findById(id);
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Delete project image from disk if uploaded
    if (item.image && item.image.startsWith("/public/")) {
      try {
        const filePath = path.join(process.cwd(), "public", item.image);
        await fs.unlink(filePath);
      } catch {}
    }

    await Project.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}
