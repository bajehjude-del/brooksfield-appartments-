import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAdminSettingsPayload, updateSettings } from "@/lib/settings";
import { AppSettings } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ success: true, data: getAdminSettingsPayload() });
}

export async function PATCH(request: NextRequest) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ success: false, error: "Admin authentication required" }, { status: 401 });
    }
    const body = (await request.json()) as Partial<AppSettings>;
    if (!body || typeof body !== "object") {
      return NextResponse.json({ success: false, error: "Invalid settings payload" }, { status: 400 });
    }
    updateSettings(body);
    return NextResponse.json({ success: true, data: getAdminSettingsPayload() });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save settings";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
