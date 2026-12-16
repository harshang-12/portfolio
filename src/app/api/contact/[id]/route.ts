import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import ContactQuery from "@/models/ContactQuery";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";
import { getErrorMessage } from "@/lib/error";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    if (!token || !verifyToken(token)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { id } = await params;
    
    await ContactQuery.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}
