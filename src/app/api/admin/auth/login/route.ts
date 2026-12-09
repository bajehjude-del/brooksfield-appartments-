import { NextRequest, NextResponse } from "next/server";
import {
  createAdminSessionToken,
  getAdminCookieName,
  isAdminPasswordConfigured,
  verifyAdminPassword,
} from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { password?: string };
    if (!isAdminPasswordConfigured()) {
      return NextResponse.json(
        { success: false, error: "Admin password is not configured. Set ADMIN_PASSWORD on the server." },
        { status: 503 }
      );
    }
    if (!verifyAdminPassword(body.password || "")) {
      return NextResponse.json({ success: false, error: "Invalid admin password" }, { status: 401 });
    }

    const response = NextResponse.json({ success: true });
    response.cookies.set(getAdminCookieName(), createAdminSessionToken(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ success: false, error: "Unable to sign in" }, { status: 500 });
  }
}
