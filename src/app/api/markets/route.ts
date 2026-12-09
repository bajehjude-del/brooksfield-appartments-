import { NextResponse } from "next/server";
import { getMarketSnapshot } from "@/lib/markets";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = getSettings();
  if (!settings.markets.enabled) {
    return NextResponse.json(
      { success: false, error: "Markets section is currently disabled" },
      { status: 404 }
    );
  }

  const snapshot = await getMarketSnapshot();
  return NextResponse.json({
    success: true,
    data: snapshot,
    disclaimer:
      "Market information is provided for general information only and may be delayed. It is not investment advice and Brooksfield does not execute trades.",
  });
}
