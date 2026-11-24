import { NextRequest, NextResponse } from "next/server";
import { paystack } from "@/lib/paystack";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, amount, propertyId, checkIn, checkOut, metadata } = body;

    if (!email || !amount || !propertyId) {
      return NextResponse.json({ success: false, error: "Missing required payment fields" }, { status: 400 });
    }

    // Double-booking safety check before authorizing payment
    const isAvailable = await db.checkAvailability(propertyId, checkIn, checkOut);
    if (!isAvailable) {
      return NextResponse.json(
        { success: false, error: "These dates are no longer available. Please select alternative dates." },
        { status: 409 }
      );
    }

    // Generate reference code
    const reference = `pstk_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    const paystackSession = await paystack.initializeTransaction({
      email,
      amount: Math.round(amount * 100), // convert to cents
      reference,
      currency: "USD",
      metadata: {
        propertyId,
        checkIn,
        checkOut,
        ...metadata,
      },
    });

    return NextResponse.json({ success: true, data: paystackSession.data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to initialize payment";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
