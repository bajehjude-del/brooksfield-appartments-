import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const hostId = searchParams.get("hostId");

    let bookings;
    if (userId) {
      bookings = await db.getBookingsByUser(userId);
    } else if (hostId) {
      bookings = await db.getBookingsByHost(hostId);
    } else {
      bookings = await db.getAllBookings();
    }

    return NextResponse.json({ success: true, count: bookings.length, data: bookings });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch bookings";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { propertyId, checkIn, checkOut } = body;

    if (!propertyId || !checkIn || !checkOut) {
      return NextResponse.json(
        { success: false, error: "Missing required booking details (propertyId, checkIn, checkOut)" },
        { status: 400 }
      );
    }

    // Availability verification to prevent double bookings
    const result = await db.createBooking(body);
    if (result.error) {
      return NextResponse.json({ success: false, error: result.error }, { status: 409 });
    }

    return NextResponse.json({ success: true, data: result.booking }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create booking";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
