import { NextRequest, NextResponse } from "next/server";
import { paystack } from "@/lib/paystack";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { reference, bookingId, expectedAmount } = body;

    if (!reference) {
      return NextResponse.json({ success: false, error: "Payment reference is required" }, { status: 400 });
    }

    const expectedCents = expectedAmount ? Math.round(expectedAmount * 100) : undefined;
    const verification = await paystack.verifyTransaction(reference, expectedCents);

    if (!verification.verified) {
      return NextResponse.json(
        { success: false, error: verification.error || "Payment verification failed" },
        { status: 400 }
      );
    }

    // Mark booking as confirmed & paid in database
    if (bookingId) {
      await db.updateBookingStatus(bookingId, "confirmed", "paid", reference);
    }

    return NextResponse.json({
      success: true,
      message: "Payment successfully verified by backend",
      data: verification.data,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error verifying payment transaction";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
