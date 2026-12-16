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

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    
    // Create static path inside public/uploads/
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const parsed = path.parse(safeName);
    const filename = `${parsed.name}-${Date.now()}${parsed.ext}`;
    const uploadDir = path.join(process.cwd(), "public", "public");
    
    // Ensure upload dir exists
    await fs.mkdir(uploadDir, { recursive: true });
    
    // Write buffer to local file
    const filePath = path.join(uploadDir, filename);
    await fs.writeFile(filePath, buffer);

    // Return the route relative to public
    const fileRoute = `/public/${filename}`;
    return NextResponse.json({ success: true, url: fileRoute });
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}
