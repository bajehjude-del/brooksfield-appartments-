"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Booking, Property } from "@/types";
import { PropertyCard } from "@/components/property/PropertyCard";
import {
  Luggage,
  Heart,
  User as UserIcon,
  Calendar,
  MapPin,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

function DashboardContent() {
  const { user, updateProfile } = useAuth();
  const searchParams = useSearchParams();
  const defaultTab = (searchParams.get("tab") as "trips" | "saved" | "profile") || "trips";

  const [activeTab, setActiveTab] = useState<"trips" | "saved" | "profile">(defaultTab);
  const [tripFilter, setTripFilter] = useState<"upcoming" | "previous" | "cancelled">("upcoming");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [savedProperties, setSavedProperties] = useState<Property[]>([]);
  const [, setLoading] = useState(true);

  // Profile edit state
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const userId = user?.id || "usr_guest_01";

        // Fetch user bookings
        const bRes = await fetch(`/api/bookings?userId=${userId}`);
        const bData = await bRes.json();
        if (bData.success) {
          setBookings(bData.data);
        }

        // Fetch saved favorites
        const fRes = await fetch(`/api/favorites?userId=${userId}`);
        const fData = await fRes.json();
        if (fData.success) {
          setSavedProperties(fData.data);
        }
      } catch (err) {
        console.error("Dashboard data load error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;

    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled", paymentStatus: "refunded" }),
      });
      const data = await res.json();
      if (data.success) {
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, status: "cancelled", paymentStatus: "refunded" } : b))
        );
      }
    } catch {
      alert("Failed to cancel booking");
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, phone, bio });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  // Filter bookings based on status & dates
  const nowStr = new Date().toISOString().split("T")[0];
  const upcomingBookings = bookings.filter((b) => b.status === "confirmed" && b.checkOut >= nowStr);
  const previousBookings = bookings.filter((b) => b.status === "completed" || (b.status === "confirmed" && b.checkOut < nowStr));
  const cancelledBookings = bookings.filter((b) => b.status === "cancelled");

  const displayBookings =
    tripFilter === "upcoming"
      ? upcomingBookings
      : tripFilter === "previous"
      ? previousBookings
      : cancelledBookings;

  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen">
      {/* USER GREETING BANNER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#EBEBEB]">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white shadow-md bg-[#EBEBEB]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"}
              alt={user?.name || "User"}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#222222]">
              Welcome back, {user?.name || "Elena"}
            </h1>
            <p className="text-xs text-[#717171] mt-0.5">
              Aura Member since {user?.joinedDate || "2024"} • {bookings.length} reservations
            </p>
          </div>
        </div>

        {/* TABS */}
        <div className="flex items-center gap-1.5 p-1 bg-[#F7F7F7] rounded-2xl self-start sm:self-auto">
          <button
            onClick={() => setActiveTab("trips")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === "trips"
                ? "bg-white text-[#222222] shadow-xs"
                : "text-[#717171] hover:text-[#222222]"
            }`}
          >
            <Luggage className="w-4 h-4" />
            <span>My Trips</span>
          </button>
          <button
            onClick={() => setActiveTab("saved")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === "saved"
                ? "bg-white text-[#222222] shadow-xs"
                : "text-[#717171] hover:text-[#222222]"
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>Wishlist ({savedProperties.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === "profile"
                ? "bg-white text-[#222222] shadow-xs"
                : "text-[#717171] hover:text-[#222222]"
            }`}
          >
            <UserIcon className="w-4 h-4" />
            <span>Profile & Settings</span>
          </button>
        </div>
      </div>

      {/* TAB CONTENT */}
      <div className="mt-8">
        {/* 1. TRIPS TAB */}
        {activeTab === "trips" && (
          <div>
            {/* SUB FILTER TABS */}
            <div className="flex items-center gap-2 mb-6">
              <button
                onClick={() => setTripFilter("upcoming")}
                className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all ${
                  tripFilter === "upcoming"
                    ? "bg-[#222222] text-white border-[#222222]"
                    : "border-[#EBEBEB] text-[#717171] hover:bg-white"
                }`}
              >
                Upcoming ({upcomingBookings.length})
              </button>
              <button
                onClick={() => setTripFilter("previous")}
                className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all ${
                  tripFilter === "previous"
                    ? "bg-[#222222] text-white border-[#222222]"
                    : "border-[#EBEBEB] text-[#717171] hover:bg-white"
                }`}
              >
                Previous ({previousBookings.length})
              </button>
              <button
                onClick={() => setTripFilter("cancelled")}
                className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all ${
                  tripFilter === "cancelled"
                    ? "bg-[#222222] text-white border-[#222222]"
                    : "border-[#EBEBEB] text-[#717171] hover:bg-white"
                }`}
              >
                Cancelled ({cancelledBookings.length})
              </button>
            </div>

            {/* BOOKINGS LIST */}
            {displayBookings.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#EBEBEB] max-w-md mx-auto">
                <Luggage className="w-10 h-10 text-[#FF385C] mx-auto mb-3" />
                <h3 className="text-sm font-semibold text-[#222222] mb-1">
                  No {tripFilter} reservations found
                </h3>
                <p className="text-xs text-[#717171] mb-5">
                  When you book a stay at an Aura residence, your trip details will appear here.
                </p>
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#222222] text-white text-xs font-semibold shadow-sm hover:bg-[#000000] transition-all"
                >
                  <span>Explore residences</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {displayBookings.map((b) => (
                  <div
                    key={b.id}
                    className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EBEBEB] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6"
                  >
                    <div className="flex items-start gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={b.propertyImage}
                        alt={b.propertyTitle}
                        className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover shrink-0"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-semibold text-[#FF385C] bg-[#F7F7F7] px-2 py-0.5 rounded border border-[#EBEBEB]">
                            {b.bookingReference}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded uppercase ${
                              b.status === "confirmed"
                                ? "bg-emerald-50 text-emerald-700"
                                : b.status === "completed"
                                ? "bg-blue-50 text-blue-700"
                                : "bg-zinc-100 text-zinc-600"
                            }`}
                          >
                            {b.status}
                          </span>
                        </div>

                        <h3 className="text-sm sm:text-base font-semibold text-[#222222]">
                          {b.propertyTitle}
                        </h3>

                        <div className="flex items-center gap-3 text-xs text-[#717171]">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#B0B0B0]" />
                            {b.propertyLocation}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#B0B0B0]" />
                            {b.checkIn} → {b.checkOut} ({b.nights} nights)
                          </span>
                        </div>

                        <p className="text-xs text-[#B0B0B0]">
                          {b.guests.adults + b.guests.children} guests • Total: ${b.pricing.totalPrice} USD (Paid via Paystack)
                        </p>

                        {b.specialRequests && (
                          <p className="text-[11px] text-[#717171] italic pt-1">
                            &ldquo;{b.specialRequests}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 self-end md:self-center">
                      <Link
                        href={`/properties/${b.propertyId}`}
                        className="px-4 py-2 rounded-xl border border-[#EBEBEB] text-xs font-semibold text-[#222222] hover:bg-[#F7F7F7] transition-colors"
                      >
                        View Residence
                      </Link>

                      {b.status === "confirmed" && (
                        <button
                          onClick={() => handleCancelBooking(b.id)}
                          className="px-4 py-2 rounded-xl border border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 2. SAVED WISHLIST TAB */}
        {activeTab === "saved" && (
          <div>
            {savedProperties.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#EBEBEB] max-w-md mx-auto">
                <Heart className="w-10 h-10 text-rose-400 mx-auto mb-3" />
                <h3 className="text-sm font-semibold text-[#222222] mb-1">Your wishlist is empty</h3>
                <p className="text-xs text-[#717171] mb-5">
                  Tap the heart on any property to save it to your private collection.
                </p>
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#222222] text-white text-xs font-semibold shadow-sm"
                >
                  <span>Explore residences</span>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {savedProperties.map((prop) => (
                  <PropertyCard key={prop.id} property={prop} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* 3. PROFILE & SETTINGS TAB */}
        {activeTab === "profile" && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EBEBEB] max-w-2xl mx-auto shadow-xs">
            <div className="flex items-center justify-between pb-6 border-b border-[#F7F7F7] mb-6">
              <div>
                <h2 className="text-base font-semibold text-[#222222]">Personal Information</h2>
                <p className="text-xs text-[#717171] mt-0.5">
                  Update your contact details and guest profile info.
                </p>
              </div>
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
            </div>

            {profileSaved && (
              <div className="p-3 mb-6 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Your profile information has been successfully updated.</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-[#222222] block mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#222222] block mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={user?.email || "guest@aurastays.com"}
                  disabled
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] bg-[#F7F7F7] text-[#B0B0B0] cursor-not-allowed"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#222222] block mb-1.5">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#222222] block mb-1.5">About You / Bio</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  className="w-full text-xs p-3 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222]"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#222222] text-white text-xs font-semibold shadow-sm hover:bg-[#000000] transition-all"
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-32 text-center text-xs text-[#717171]">Loading dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
