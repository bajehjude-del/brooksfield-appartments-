import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { SearchFilters } from "@/types";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const location = searchParams.get("location") || undefined;
    const checkIn = searchParams.get("checkIn") || undefined;
    const checkOut = searchParams.get("checkOut") || undefined;
    const category = (searchParams.get("category") as SearchFilters["category"]) || undefined;
    const minPrice = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined;
    const maxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined;
    const guests = searchParams.get("guests") ? Number(searchParams.get("guests")) : undefined;
    const bedrooms = searchParams.get("bedrooms") ? Number(searchParams.get("bedrooms")) : undefined;
    const bathrooms = searchParams.get("bathrooms") ? Number(searchParams.get("bathrooms")) : undefined;
    const minRating = searchParams.get("minRating") ? Number(searchParams.get("minRating")) : undefined;
    const sortBy = (searchParams.get("sortBy") as SearchFilters["sortBy"]) || undefined;
    const amenities = searchParams.getAll("amenities");

    const filters: SearchFilters = {
      location,
      checkIn,
      checkOut,
      category,
      minPrice,
      maxPrice,
      guests,
      bedrooms,
      bathrooms,
      minRating,
      sortBy,
      amenities: amenities.length > 0 ? amenities : undefined,
    };

    const properties = await db.getProperties(filters);
    return NextResponse.json({ success: true, count: properties.length, data: properties });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch properties";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ success: false, error: "Admin authentication required" }, { status: 401 });
    }
    const body = await request.json();
    if (!body.title || !body.location || !body.pricePerNight) {
      return NextResponse.json({ success: false, error: "Missing required property fields" }, { status: 400 });
    }

    const newProperty = await db.createProperty(body);
    return NextResponse.json({ success: true, data: newProperty }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create property";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
