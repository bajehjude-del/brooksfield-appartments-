"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Property, Booking, PropertyCategory } from "@/types";
import {
  Building2,
  DollarSign,
  Calendar as CalendarIcon,
  Plus,
  CheckCircle2,
  Eye,
  Edit2,
  Star,
  Sparkles,
  ArrowRight,
  MessageCircle,
  X,
  ImagePlus,
} from "lucide-react";
import { isValidWhatsAppNumber } from "@/lib/whatsapp";

function HostContent() {
  const { user, updateProfile } = useAuth();
  const searchParams = useSearchParams();
  const defaultAction = searchParams.get("action");

  const [activeTab, setActiveTab] = useState<"listings" | "bookings" | "calendar" | "new_property">(
    defaultAction === "new" ? "new_property" : "listings"
  );

  const [properties, setProperties] = useState<Property[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [, setLoading] = useState(true);

  // New Property Form State
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<PropertyCategory>("villas");
  const [propertyType, setPropertyType] = useState("Entire luxury residence");
  const [city, setCity] = useState("Lake Como");
  const [country, setCountry] = useState("Italy");
  const [address] = useState("Via San Giorgio 12");
  const [lat] = useState(45.987);
  const [lng] = useState(9.262);
  const [pricePerNight, setPricePerNight] = useState(750);
  const [cleaningFee] = useState(150);
  const [maxGuests, setMaxGuests] = useState(6);
  const [bedrooms, setBedrooms] = useState(3);
  const [beds, setBeds] = useState(3);
  const [bathrooms, setBathrooms] = useState(3);
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80");
  const [newImages, setNewImages] = useState<string[]>([]);
  const [selectedAmenities] = useState<string[]>(["wifi", "pool", "chef_kitchen"]);
  const [createdSuccess, setCreatedSuccess] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState(user?.whatsapp || "");
  const [whatsappStatus, setWhatsappStatus] = useState("");
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [editPrice, setEditPrice] = useState(0);
  const [editImages, setEditImages] = useState<string[]>([]);
  const [editBlockedDates, setEditBlockedDates] = useState<string[]>([]);
  const [editWhatsapp, setEditWhatsapp] = useState("");
  const [editStatus, setEditStatus] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [calendarPropertyId, setCalendarPropertyId] = useState("");
  const [calendarStatus, setCalendarStatus] = useState("");

  useEffect(() => {
    async function loadHostData() {
      setLoading(true);
      try {
        const pRes = await fetch("/api/properties");
        const pData = await pRes.json();
        if (pData.success) {
          // Show properties (all or host's)
          setProperties(pData.data);
        }

        const bRes = await fetch("/api/bookings");
        const bData = await bRes.json();
        if (bData.success) {
          setBookings(bData.data);
        }
      } catch (err) {
        console.error("Host data error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadHostData();
  }, []);

  const handleBookingAction = async (bookingId: string, newStatus: "confirmed" | "cancelled") => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b))
        );
      }
    } catch {
      alert("Failed to update booking status");
    }
  };

  const handleCreateProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newPropPayload = {
        title,
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        description,
        category,
        propertyType,
        location: {
          address,
          city,
          country,
          lat,
          lng,
        },
        pricePerNight,
        cleaningFee,
        serviceFeePercent: 12,
        specs: {
          maxGuests,
          bedrooms,
          beds,
          bathrooms,
        },
        amenities: selectedAmenities,
        houseRules: [
          "Check-in: 3:00 PM – 9:00 PM",
          "Check-out: 11:00 AM",
          "No smoking indoors",
        ],
        images: [...newImages, imageUrl],
        hostWhatsApp: whatsappNumber || undefined,
        host: user || {
          id: "usr_host_01",
          name: "Alexander Wright",
          email: "host@aurastays.com",
          role: "host",
          avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
          joinedDate: "January 2022",
          isSuperhost: true,
          isVerified: true,
        },
      };

      const res = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPropPayload),
      });

      const data = await res.json();
      if (data.success) {
        setProperties((prev) => [data.data, ...prev]);
        setCreatedSuccess(true);
        setTimeout(() => {
          setCreatedSuccess(false);
          setActiveTab("listings");
        }, 1800);
      }
    } catch {
      alert("Error adding property");
    }
  };

  const handleSaveWhatsapp = async () => {
    if (!isValidWhatsAppNumber(whatsappNumber)) {
      setWhatsappStatus("Enter a valid WhatsApp number with country code.");
      return;
    }
    setWhatsappStatus("Saving...");
    try {
      const results = await Promise.all(
        properties.map(async (property) => {
          const res = await fetch(`/api/properties/${property.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ hostWhatsApp: whatsappNumber }),
          });
          const data = await res.json();
          return data.success ? (data.data as Property) : null;
        })
      );
      const updatedById = new Map<string, Property>();
      results.forEach((result) => {
        if (result) updatedById.set(result.id, result);
      });
      setProperties((prev) =>
        prev.map((property) => updatedById.get(property.id) || { ...property, hostWhatsApp: whatsappNumber })
      );
      updateProfile({ whatsapp: whatsappNumber });
      setWhatsappStatus("WhatsApp number saved for all your listings.");
    } catch {
      setWhatsappStatus("Could not save the number. Please try again.");
    }
  };

  const handleOpenEdit = (property: Property) => {
    setEditingProperty(property);
    setEditPrice(property.pricePerNight);
    setEditImages([...property.images]);
    setEditBlockedDates([...(property.blockedDates || [])]);
    setEditWhatsapp(property.hostWhatsApp || user?.whatsapp || "");
    setEditStatus("");
  };

  const handleSaveEdit = async () => {
    if (!editingProperty) return;
    if (editImages.length === 0) {
      setEditStatus("Add at least one property photo.");
      return;
    }
    if (editWhatsapp && !isValidWhatsAppNumber(editWhatsapp)) {
      setEditStatus("Enter a valid WhatsApp number with country code.");
      return;
    }
    setSavingEdit(true);
    setEditStatus("Saving...");
    try {
      const res = await fetch(`/api/properties/${editingProperty.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pricePerNight: editPrice,
          images: editImages,
          blockedDates: editBlockedDates,
          hostWhatsApp: editWhatsapp,
        }),
      });
      const data = await res.json();
      if (data.success) {
        const updated = data.data as Property;
        setProperties((prev) => prev.map((property) => (property.id === updated.id ? updated : property)));
        setEditStatus("Listing updated.");
        setTimeout(() => setEditingProperty(null), 700);
      } else {
        setEditStatus("Could not update this listing.");
      }
    } catch {
      setEditStatus("Could not update this listing.");
    } finally {
      setSavingEdit(false);
    }
  };

  const addImageFiles = (files: FileList | null, setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setter((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const activeCalendarProperty =
    properties.find((property) => property.id === calendarPropertyId) || properties[0];

  const calendarToday = new Date();
  const calendarYear = calendarToday.getFullYear();
  const calendarMonth = calendarToday.getMonth();
  const calendarDays = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const calendarOffset = new Date(calendarYear, calendarMonth, 1).getDay();
  const calendarMonthName = calendarToday.toLocaleString("en-US", { month: "long", year: "numeric" });
  const calendarDateKey = (day: number) =>
    `${calendarYear}-${String(calendarMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  const toggleCalendarDate = async (dateKey: string) => {
    if (!activeCalendarProperty) return;
    const isBooked = bookings.some(
      (booking) =>
        booking.propertyId === activeCalendarProperty.id &&
        booking.status !== "cancelled" &&
        dateKey >= booking.checkIn &&
        dateKey < booking.checkOut
    );
    if (isBooked) {
      setCalendarStatus("That date is booked by a guest.");
      return;
    }
    const blockedDates = activeCalendarProperty.blockedDates || [];
    const nextDates = blockedDates.includes(dateKey)
      ? blockedDates.filter((date) => date !== dateKey)
      : [...blockedDates, dateKey];
    try {
      const res = await fetch(`/api/properties/${activeCalendarProperty.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blockedDates: nextDates }),
      });
      const data = await res.json();
      if (data.success) {
        const updated = data.data as Property;
        setProperties((prev) => prev.map((property) => (property.id === updated.id ? updated : property)));
        setCalendarStatus(blockedDates.includes(dateKey) ? "Date reopened." : "Date blocked.");
      } else {
        setCalendarStatus("Could not update availability.");
      }
    } catch {
      setCalendarStatus("Could not update availability.");
    }
  };

  // Metrics
  const totalEarnings = bookings
    .filter((b) => b.status === "confirmed" || b.status === "completed")
    .reduce((sum, b) => sum + (b.pricing.totalPrice - b.pricing.serviceFee), 0);

  const totalBookingsCount = bookings.length;
  const activeListingsCount = properties.length;

  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen">
      {/* HEADER BANNER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#EBEBEB]">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FF385C] mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            Host Management Suite
          </div>
          <h1 className="text-2xl font-bold text-[#222222]">
            Host Dashboard • {user?.name || "Alexander Wright"}
          </h1>
          <p className="text-xs text-[#717171] mt-0.5">
            Manage your high-yield residences, review reservations, and update pricing calendars.
          </p>
        </div>

        <button
          onClick={() => setActiveTab("new_property")}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#222222] hover:bg-[#000000] text-white text-xs font-semibold shadow-sm transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Residence</span>
        </button>
      </div>

      {/* METRICS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 my-8">
        <div className="bg-white p-5 rounded-3xl border border-[#EBEBEB] shadow-2xs">
          <div className="flex items-center justify-between text-[#717171] text-xs mb-2">
            <span>Net Host Earnings</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-[#222222]">
            ${totalEarnings.toLocaleString()} USD
          </div>
          <p className="text-[11px] text-emerald-600 mt-1 font-medium">
            +14% vs last quarter (Escrow paid)
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-[#EBEBEB] shadow-2xs">
          <div className="flex items-center justify-between text-[#717171] text-xs mb-2">
            <span>Active Residences</span>
            <Building2 className="w-4 h-4 text-[#FF385C]" />
          </div>
          <div className="text-2xl font-bold text-[#222222]">{activeListingsCount}</div>
          <p className="text-[11px] text-[#717171] mt-1 font-medium">100% verified portfolio</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-[#EBEBEB] shadow-2xs">
          <div className="flex items-center justify-between text-[#717171] text-xs mb-2">
            <span>Total Reservations</span>
            <CalendarIcon className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-[#222222]">{totalBookingsCount}</div>
          <p className="text-[11px] text-[#717171] mt-1 font-medium">0 double-booking conflicts</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-[#EBEBEB] shadow-2xs">
          <div className="flex items-center justify-between text-[#717171] text-xs mb-2">
            <span>Guest Review Rating</span>
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-[#222222]">4.97 ★</div>
          <p className="text-[11px] text-amber-600 mt-1 font-medium">Superhost tier maintained</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#EBEBEB] p-5 sm:p-6 mb-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-[#25D366]/10 flex items-center justify-center shrink-0">
            <MessageCircle className="w-5 h-5 text-[#25D366]" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#222222]">WhatsApp for guest inquiries</h3>
            <p className="text-xs text-[#717171] mt-0.5">
              Guests will see a direct chat button on every listing. Use your country code.
            </p>
            {whatsappStatus && (
              <p className={`text-[11px] mt-1.5 font-medium ${whatsappStatus.includes("saved") ? "text-emerald-600" : "text-[#FF385C]"}`}>
                {whatsappStatus}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto">
          <input
            type="tel"
            value={whatsappNumber}
            onChange={(e) => {
              setWhatsappNumber(e.target.value);
              setWhatsappStatus("");
            }}
            placeholder="+1 415 555 0134"
            className="w-full sm:w-56 px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222] text-xs"
          />
          <button
            onClick={handleSaveWhatsapp}
            className="px-5 py-2.5 rounded-xl bg-[#222222] hover:bg-[#000000] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Save number
          </button>
        </div>
      </div>

      {/* DASHBOARD TABS */}
      <div className="flex items-center gap-2 border-b border-[#EBEBEB] pb-4 mb-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab("listings")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
            activeTab === "listings"
              ? "bg-[#222222] text-white shadow-xs"
              : "text-[#717171] hover:bg-white"
          }`}
        >
          My Listings ({properties.length})
        </button>
        <button
          onClick={() => setActiveTab("bookings")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
            activeTab === "bookings"
              ? "bg-[#222222] text-white shadow-xs"
              : "text-[#717171] hover:bg-white"
          }`}
        >
          Booking Requests ({bookings.length})
        </button>
        <button
          onClick={() => setActiveTab("calendar")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
            activeTab === "calendar"
              ? "bg-[#222222] text-white shadow-xs"
              : "text-[#717171] hover:bg-white"
          }`}
        >
          Availability Calendar
        </button>
        <button
          onClick={() => setActiveTab("new_property")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
            activeTab === "new_property"
              ? "bg-[#222222] text-white shadow-xs"
              : "text-[#717171] hover:bg-white"
          }`}
        >
          + Add Residence
        </button>
      </div>

      {/* 1. LISTINGS TAB */}
      {activeTab === "listings" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((prop) => (
            <div
              key={prop.id}
              className="bg-white rounded-3xl p-5 border border-[#EBEBEB] shadow-xs flex flex-col justify-between"
            >
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={prop.images[0]}
                  alt={prop.title}
                  className="w-full h-44 rounded-2xl object-cover mb-4"
                />
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-semibold uppercase text-[#FF385C] tracking-wider">
                    {prop.category}
                  </span>
                  <span className="text-xs font-semibold text-[#222222]">
                    ${prop.pricePerNight} <span className="font-normal text-[#717171]">/ night</span>
                  </span>
                </div>
                <h3 className="font-semibold text-sm text-[#222222] line-clamp-1">{prop.title}</h3>
                <p className="text-xs text-[#717171] mt-0.5">
                  {prop.location.city}, {prop.location.country}
                </p>
                <div className="flex items-center gap-3 text-xs text-[#B0B0B0] mt-2">
                  <span>{prop.specs.maxGuests} guests</span>
                  <span>•</span>
                  <span>{prop.specs.bedrooms} beds</span>
                  <span>•</span>
                  <span>★ {prop.rating.toFixed(1)} ({prop.reviewsCount})</span>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-5 pt-4 border-t border-[#F7F7F7]">
                <Link
                  href={`/properties/${prop.id}`}
                  className="flex-1 py-2 text-center text-xs font-semibold text-[#222222] bg-[#F7F7F7] hover:bg-[#F7F7F7] rounded-xl transition-colors flex items-center justify-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5 text-[#717171]" />
                  Preview
                </Link>
                <button
                  onClick={() => handleOpenEdit(prop)}
                  className="px-3 py-2 text-xs font-semibold text-[#222222] border border-[#EBEBEB] hover:border-[#222222] rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. BOOKING REQUESTS TAB */}
      {activeTab === "bookings" && (
        <div className="bg-white rounded-3xl border border-[#EBEBEB] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F7F7] border-b border-[#EBEBEB] text-[#717171] uppercase font-semibold text-[10px] tracking-wider">
                <tr>
                  <th className="py-3.5 px-5">Guest & Residence</th>
                  <th className="py-3.5 px-5">Dates & Nights</th>
                  <th className="py-3.5 px-5">Payout Amount</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F7F7F7]">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F7F7F7]/50 transition-colors">
                    <td className="py-4 px-5">
                      <div className="font-semibold text-[#222222]">{b.guestName}</div>
                      <div className="text-[11px] text-[#717171] truncate max-w-xs">{b.propertyTitle}</div>
                    </td>
                    <td className="py-4 px-5 text-[#717171]">
                      <div>{b.checkIn} → {b.checkOut}</div>
                      <div className="text-[11px] text-[#B0B0B0]">{b.nights} nights</div>
                    </td>
                    <td className="py-4 px-5 font-semibold text-[#222222]">
                      ${b.pricing.totalPrice - b.pricing.serviceFee} USD
                    </td>
                    <td className="py-4 px-5">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          b.status === "confirmed"
                            ? "bg-emerald-50 text-emerald-700"
                            : b.status === "pending"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-zinc-100 text-zinc-600"
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right space-x-2">
                      {b.status === "pending" && (
                        <>
                          <button
                            onClick={() => handleBookingAction(b.id, "confirmed")}
                            className="px-3 py-1.5 rounded-lg bg-[#222222] text-white text-[11px] font-medium"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleBookingAction(b.id, "cancelled")}
                            className="px-3 py-1.5 rounded-lg border border-[#EBEBEB] text-[#717171] hover:text-rose-600 text-[11px]"
                          >
                            Decline
                          </button>
                        </>
                      )}
                      {b.status === "confirmed" && (
                        <span className="text-[11px] text-emerald-600 font-medium">Confirmed ✓</span>
                      )}
                      {b.status === "cancelled" && (
                        <span className="text-[11px] text-[#B0B0B0]">Cancelled</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. AVAILABILITY CALENDAR */}
      {activeTab === "calendar" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EBEBEB] shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#F7F7F7]">
            <div>
              <h3 className="text-base font-semibold text-[#222222]">Reservation & Availability Calendar</h3>
              <p className="text-xs text-[#717171] mt-0.5">
                Click an available date to block or reopen it for {activeCalendarProperty?.title || "your listing"}.
              </p>
              {calendarStatus && <p className="text-[11px] text-[#FF385C] mt-1.5 font-medium">{calendarStatus}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#F7F7F7] border border-[#EBEBEB]" />
                Available
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-100 border border-amber-400" />
                Blocked
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#222222] text-white" />
                Booked
              </span>
            </div>
          </div>

          <div className="mb-5 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <select
              value={activeCalendarProperty?.id || ""}
              onChange={(e) => setCalendarPropertyId(e.target.value)}
              className="w-full sm:w-80 px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222] text-xs"
            >
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.title}
                </option>
              ))}
            </select>
            <p className="text-sm font-semibold text-[#222222]">{calendarMonthName}</p>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-xs">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="py-2 font-bold text-[#B0B0B0] text-[11px] uppercase">
                {day}
              </div>
            ))}
            {Array.from({ length: calendarOffset }, (_, i) => (
              <div key={`empty-${i}`} className="h-16" />
            ))}
            {Array.from({ length: calendarDays }, (_, i) => {
              const day = i + 1;
              const dateKey = calendarDateKey(day);
              const booked = bookings.some(
                (booking) =>
                  booking.propertyId === activeCalendarProperty?.id &&
                  booking.status !== "cancelled" &&
                  dateKey >= booking.checkIn &&
                  dateKey < booking.checkOut
              );
              const blocked = activeCalendarProperty?.blockedDates?.includes(dateKey) || false;
              const past = dateKey < new Date().toISOString().slice(0, 10);
              return (
                <button
                  key={day}
                  type="button"
                  disabled={!activeCalendarProperty || booked || past}
                  onClick={() => toggleCalendarDate(dateKey)}
                  className={`h-16 p-2 rounded-2xl border transition-all flex flex-col justify-between text-left disabled:cursor-default ${
                    booked
                      ? "bg-[#222222] text-white border-[#222222]"
                      : blocked
                      ? "bg-amber-50 text-amber-800 border-amber-300 hover:border-amber-500"
                      : past
                      ? "bg-[#F7F7F7] text-[#B0B0B0] border-[#EBEBEB]"
                      : "bg-white text-[#222222] border-[#EBEBEB] hover:border-[#222222] hover:shadow-xs"
                  }`}
                >
                  <span className="font-semibold text-xs">{day}</span>
                  <span className="text-[10px] text-right font-medium">
                    {booked ? "Booked" : blocked ? "Blocked" : past ? "—" : `${activeCalendarProperty?.pricePerNight || 0}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. NEW PROPERTY FORM */}
      {activeTab === "new_property" && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EBEBEB] max-w-3xl mx-auto shadow-xs">
          <div className="pb-6 border-b border-[#F7F7F7] mb-6">
            <h2 className="text-lg font-semibold text-[#222222]">Submit a New Residence</h2>
            <p className="text-xs text-[#717171] mt-0.5">
              Add your luxury property to the Aura portfolio. All listings undergo curation checks.
            </p>
          </div>

          {createdSuccess && (
            <div className="p-4 mb-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>Residence successfully submitted and published to Aura!</span>
            </div>
          )}

          <form onSubmit={handleCreateProperty} className="space-y-6">
            <div>
              <label className="text-xs font-medium text-[#222222] block mb-1.5">Property Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Villa San Giorgio Waterfront Palace"
                required
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-[#222222] block mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PropertyCategory)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222]"
                >
                  <option value="villas">Luxury Villas</option>
                  <option value="apartments">Apartments</option>
                  <option value="beach_houses">Beachfront</option>
                  <option value="entire_homes">Entire Homes</option>
                  <option value="holiday_homes">Holiday Chalets</option>
                  <option value="unique_stays">Unique Stays</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-[#222222] block mb-1.5">Property Type Subtitle</label>
                <input
                  type="text"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  placeholder="e.g. Entire cliffside estate"
                  required
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-[#222222] block mb-1.5">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222]"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#222222] block mb-1.5">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  required
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222]"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#222222] block mb-1.5">Nightly Price ($ USD)</label>
                <input
                  type="number"
                  value={pricePerNight}
                  onChange={(e) => setPricePerNight(Number(e.target.value))}
                  required
                  min={50}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222]"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3">
              <div>
                <label className="text-[11px] font-medium text-[#717171] block mb-1">Max Guests</label>
                <input
                  type="number"
                  value={maxGuests}
                  onChange={(e) => setMaxGuests(Number(e.target.value))}
                  min={1}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-[#EBEBEB]"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#717171] block mb-1">Bedrooms</label>
                <input
                  type="number"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(Number(e.target.value))}
                  min={1}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-[#EBEBEB]"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#717171] block mb-1">Beds</label>
                <input
                  type="number"
                  value={beds}
                  onChange={(e) => setBeds(Number(e.target.value))}
                  min={1}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-[#EBEBEB]"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#717171] block mb-1">Baths</label>
                <input
                  type="number"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(Number(e.target.value))}
                  min={1}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-[#EBEBEB]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#222222] block mb-1.5">Primary Photography URL</label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                required
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#222222] block mb-1.5">
                Property Gallery
              </label>
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#EBEBEB] hover:border-[#222222] text-xs font-semibold text-[#222222] cursor-pointer transition-colors">
                <ImagePlus className="w-4 h-4" />
                Upload photos
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => addImageFiles(e.target.files, setNewImages)}
                  className="hidden"
                />
              </label>
              {newImages.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {newImages.map((src, index) => (
                    <div key={`${src.slice(0, 40)}-${index}`} className="relative w-20 h-20">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={`New photo ${index + 1}`} className="w-full h-full rounded-xl object-cover" />
                      <button
                        type="button"
                        onClick={() => setNewImages((prev) => prev.filter((_, i) => i !== index))}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#222222] text-white flex items-center justify-center"
                        aria-label="Remove photo"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="text-xs font-medium text-[#222222] block mb-1.5">Architectural Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Describe the space, history, materials, and unique views..."
                required
                className="w-full text-xs p-3.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222]"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="px-8 py-3 rounded-2xl bg-[#222222] hover:bg-[#000000] text-white text-xs font-semibold shadow-md transition-all flex items-center gap-2"
              >
                <span>Publish Residence</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>
      )}

      {editingProperty && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-airbnb-lg p-6 sm:p-8 my-auto">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <h2 className="text-lg font-semibold text-[#222222]">Edit listing</h2>
                <p className="text-xs text-[#717171] mt-0.5">{editingProperty.title}</p>
              </div>
              <button
                onClick={() => setEditingProperty(null)}
                className="p-2 rounded-full hover:bg-[#F7F7F7] text-[#717171]"
                aria-label="Close editor"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-[#222222] block mb-1.5">Nightly price ($)</label>
                  <input
                    type="number"
                    min={50}
                    value={editPrice}
                    onChange={(e) => setEditPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222] text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#222222] block mb-1.5">WhatsApp number</label>
                  <input
                    type="tel"
                    value={editWhatsapp}
                    onChange={(e) => setEditWhatsapp(e.target.value)}
                    placeholder="+1 415 555 0134"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222] text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#222222] block mb-2">Gallery</label>
                <div className="flex flex-wrap gap-2">
                  {editImages.map((src, index) => (
                    <div key={`${src.slice(0, 40)}-${index}`} className="relative w-20 h-20">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={`Listing photo ${index + 1}`} className="w-full h-full rounded-xl object-cover" />
                      <button
                        type="button"
                        onClick={() => setEditImages((prev) => prev.filter((_, i) => i !== index))}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#222222] text-white flex items-center justify-center"
                        aria-label="Remove photo"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <label className="w-20 h-20 rounded-xl border border-dashed border-[#DDDDDD] hover:border-[#222222] text-[#717171] flex flex-col items-center justify-center cursor-pointer transition-colors">
                    <ImagePlus className="w-5 h-5" />
                    <span className="text-[10px] mt-1">Add</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => addImageFiles(e.target.files, setEditImages)}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  type="url"
                  placeholder="Or paste a photo URL and press Enter"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const input = e.currentTarget;
                      if (input.value.trim()) {
                        setEditImages((prev) => [...prev, input.value.trim()]);
                        input.value = "";
                      }
                    }
                  }}
                  className="w-full mt-3 px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222] text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#222222] block mb-2">Blocked dates</label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {editBlockedDates.length === 0 ? (
                    <span className="text-[11px] text-[#B0B0B0]">No blocked dates</span>
                  ) : (
                    editBlockedDates.map((date) => (
                      <button
                        key={date}
                        onClick={() => setEditBlockedDates((prev) => prev.filter((item) => item !== date))}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F7F7F7] text-[11px] text-[#222222] hover:bg-[#EBEBEB]"
                      >
                        {date}
                        <X className="w-3 h-3" />
                      </button>
                    ))
                  )}
                </div>
                <input
                  type="date"
                  onChange={(e) => {
                    if (e.target.value) {
                      setEditBlockedDates((prev) =>
                        prev.includes(e.target.value) ? prev : [...prev, e.target.value]
                      );
                    }
                  }}
                  className="w-full sm:w-56 px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222] text-xs"
                />
              </div>

              {editStatus && (
                <p className={`text-xs font-medium ${editStatus.includes("updated") ? "text-emerald-600" : "text-[#FF385C]"}`}>
                  {editStatus}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setEditingProperty(null)}
                  className="px-5 py-2.5 rounded-xl border border-[#EBEBEB] text-xs font-semibold text-[#222222] hover:bg-[#F7F7F7]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  disabled={savingEdit}
                  className="px-6 py-2.5 rounded-xl bg-[#222222] hover:bg-[#000000] text-white text-xs font-semibold disabled:opacity-60"
                >
                  {savingEdit ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function HostPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-32 text-center text-xs text-[#717171]">Loading host portal...</div>}>
      <HostContent />
    </Suspense>
  );
}
