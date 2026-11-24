import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!["approved", "pending", "rejected"].includes(status)) {
      return NextResponse.json({ success: false, error: "Invalid property status" }, { status: 400 });
    }

    const updated = await db.updatePropertyStatus(id, status);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Property not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update property status";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
