import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";
import { getErrorMessage } from "@/lib/error";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    if (!token || !verifyToken(token)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { url } = await request.json();
    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    // Safeguard: only allow deleting files within our public/public/ directory
    if (!url.startsWith("/public/")) {
      return NextResponse.json({ error: "Invalid file path segment" }, { status: 400 });
    }

    const filePath = path.join(process.cwd(), "public", url);
    
    try {
      await fs.unlink(filePath);
      console.log(`Successfully deleted file from disk: ${filePath}`);
    } catch (err: unknown) {
      console.warn(`File could not be deleted from disk (it may have been deleted already): ${getErrorMessage(err)}`);
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}
