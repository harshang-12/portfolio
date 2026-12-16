import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { dbConnect } from "@/lib/mongodb";
import PersonalInfo from "@/models/PersonalInfo";
import { getErrorMessage } from "@/lib/error";

export async function GET() {
  try {
    await dbConnect();
    const info = await PersonalInfo.findOne().lean<{ name?: string; resumeUrl?: string }>();
    const resumeUrl = info?.resumeUrl;

    if (!resumeUrl || !resumeUrl.startsWith("/public/")) {
      return NextResponse.json({ error: "Resume not uploaded" }, { status: 404 });
    }

    const publicDir = path.resolve(process.cwd(), "public");
    const relativePath = resumeUrl.replace(/^\/+/, "");
    const filePath = path.resolve(publicDir, relativePath);

    if (!filePath.startsWith(publicDir + path.sep)) {
      return NextResponse.json({ error: "Invalid resume path" }, { status: 400 });
    }

    const fileBuffer = await fs.readFile(filePath);
    const safeOwner = (info?.name || "Resume").replace(/[^a-zA-Z0-9_-]+/g, "_");
    const filename = `${safeOwner}_Resume.pdf`;

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error, "Failed to download resume") }, { status: 500 });
  }
}
