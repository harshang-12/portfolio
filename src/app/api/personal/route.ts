import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import PersonalInfo from "@/models/PersonalInfo";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";
import { getErrorMessage } from "@/lib/error";

async function checkAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  return token && verifyToken(token);
}

export async function GET() {
  try {
    await dbConnect();
    const info = await PersonalInfo.findOne();
    return NextResponse.json(info || {});
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!await checkAuth()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await dbConnect();
    const body = await request.json();
    let info = await PersonalInfo.findOne();
    if (info) {
      info = await PersonalInfo.findByIdAndUpdate(info._id, body, { new: true, runValidators: true });
    } else {
      info = await PersonalInfo.create(body);
    }
    return NextResponse.json(info);
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 400 });
  }
}
