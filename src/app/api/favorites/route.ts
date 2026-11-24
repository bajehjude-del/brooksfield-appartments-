import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || "usr_guest_01";
    const favorites = await db.getFavorites(userId);
    return NextResponse.json({ success: true, count: favorites.length, data: favorites });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch favorites";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId = "usr_guest_01", propertyId } = body;

    if (!propertyId) {
      return NextResponse.json({ success: false, error: "Property ID required" }, { status: 400 });
    }

    const isFavorited = await db.toggleFavorite(userId, propertyId);
    return NextResponse.json({ success: true, favorited: isFavorited });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to toggle favorite";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
