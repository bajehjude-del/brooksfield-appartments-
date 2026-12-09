import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const property = await db.getPropertyById(id);
    if (!property) {
      return NextResponse.json({ success: false, error: "Property not found" }, { status: 404 });
    }
    const reviews = await db.getReviews(property.id);
    return NextResponse.json({ success: true, data: { ...property, reviews } });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch property";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ success: false, error: "Admin authentication required" }, { status: 401 });
    }
    const { id } = await params;
    const body = await request.json();
    const updated = await db.updateProperty(id, body);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Property not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update property";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
