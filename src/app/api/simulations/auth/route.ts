import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { password?: string };
    const provided = String(body?.password || "");
    const expected = process.env.ROI_ADMIN_PASSWORD || "Welcome@123";

    if (provided !== expected) {
      return NextResponse.json(
        { success: false, error: "Incorrect admin password." },
        { status: 401 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request." },
      { status: 400 }
    );
  }
}
