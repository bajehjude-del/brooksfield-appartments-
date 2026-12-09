import { NextResponse } from "next/server";
import { getPublicSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ success: true, data: getPublicSiteSettings() });
}
