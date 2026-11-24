import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const stats = await db.getAdminStats();
    const allBookings = await db.getAllBookings();
    const allProperties = await db.getProperties();
    const allUsers = await db.getAllUsers();

    return NextResponse.json({
      success: true,
      data: {
        stats,
        recentBookings: allBookings.slice(0, 8),
        properties: allProperties,
        users: allUsers,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load admin statistics";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
