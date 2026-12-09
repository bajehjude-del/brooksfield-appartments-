import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ success: false, error: "Admin authentication required" }, { status: 401 });
    }
    const stats = await db.getAdminStats();
    const allBookings = await db.getAllBookings();
    const allProperties = await db.getProperties();
    const allUsers = await db.getAllUsers();

    return NextResponse.json({
      success: true,
      data: {
        stats,
        recentBookings: allBookings.slice(0, 8),
        bookings: allBookings,
        properties: allProperties,
        users: allUsers,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load admin statistics";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
