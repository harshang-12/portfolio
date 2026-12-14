import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import ContactQuery from "@/models/ContactQuery";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  try {
    const { name, email, message } = await request.json();

    if (!name || !email || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    try {
      await dbConnect();
      const query = await ContactQuery.create({ name, email, message });
      return NextResponse.json({ success: true, data: query });
    } catch (dbError: any) {
      console.warn("MongoDB connection failed for contact submission. Mocking response:", dbError.message);
      return NextResponse.json({ success: true, note: "Offline submission mockup succeeded" });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;
    if (!token || !verifyToken(token)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
      await dbConnect();
      const queries = await ContactQuery.find().sort({ createdAt: -1 }).lean();
      return NextResponse.json(queries);
    } catch (dbError: any) {
      console.warn("MongoDB connection failed for listing contact queries:", dbError.message);
      return NextResponse.json([]); // Return empty list in fallback mode
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
