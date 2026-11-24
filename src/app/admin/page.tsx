"use client";

import React, { useState, useEffect } from "react";
import { Property, Booking, User } from "@/types";
import { useAuth } from "@/lib/auth-context";
import {
  ShieldCheck,
  TrendingUp,
  DollarSign,
  Building,
  Users,
  Check,
  X,
  Eye,
} from "lucide-react";
import Link from "next/link";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    grossVolume: 0,
    platformRevenue: 0,
    totalBookings: 0,
    activeProperties: 0,
    pendingProperties: 0,
    totalUsers: 0,
  });

  const [properties, setProperties] = useState<Property[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "moderation" | "bookings" | "users">("overview");

  useEffect(() => {
    async function loadAdminData() {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/stats");
        const data = await res.json();
        if (data.success) {
          setStats(data.data.stats);
          setProperties(data.data.properties);
          setBookings(data.data.recentBookings);
          setUsers(data.data.users);
        }
      } catch (err) {
        console.error("Admin data load error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAdminData();
  }, []);

  const handlePropertyStatus = async (propertyId: string, newStatus: "approved" | "rejected") => {
    try {
      const res = await fetch(`/api/admin/properties/${propertyId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setProperties((prev) =>
          prev.map((p) => (p.id === propertyId ? { ...p, status: newStatus } : p))
        );
      }
    } catch {
      alert("Failed to update status");
    }
  };

  const pendingPropertiesList = properties.filter((p) => p.status === "pending");

  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen">
      {/* HEADER BANNER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#EBEBEB]">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FF385C] mb-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Executive Administration
          </div>
          <h1 className="text-2xl font-bold text-[#222222]">
            Aura Platform Operations Console
          </h1>
          <p className="text-xs text-[#717171] mt-0.5">
            Admin: {user?.name || "Marcella Vance"} (Operations & Trust)
          </p>
        </div>

        {/* TABS SWITCHER */}
        <div className="flex items-center gap-1.5 p-1 bg-[#F7F7F7] rounded-2xl self-start sm:self-auto overflow-x-auto">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
              activeTab === "overview" ? "bg-white text-[#222222] shadow-xs" : "text-[#717171]"
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("moderation")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
              activeTab === "moderation" ? "bg-white text-[#222222] shadow-xs" : "text-[#717171]"
            }`}
          >
            Moderation ({pendingPropertiesList.length})
          </button>
          <button
            onClick={() => setActiveTab("bookings")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
              activeTab === "bookings" ? "bg-white text-[#222222] shadow-xs" : "text-[#717171]"
            }`}
          >
            Live Bookings
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
              activeTab === "users" ? "bg-white text-[#222222] shadow-xs" : "text-[#717171]"
            }`}
          >
            Users & Hosts
          </button>
        </div>
      </div>

      {/* METRICS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 my-8">
        <div className="bg-white p-5 rounded-3xl border border-[#EBEBEB] shadow-2xs">
          <div className="flex items-center justify-between text-[#717171] text-xs mb-1">
            <span>Gross Platform Volume</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-[#222222]">
            ${stats.grossVolume.toLocaleString()} USD
          </div>
          <p className="text-[11px] text-emerald-600 mt-1 font-medium">Verified bookings</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-[#EBEBEB] shadow-2xs">
          <div className="flex items-center justify-between text-[#717171] text-xs mb-1">
            <span>Net Platform Revenue (12%)</span>
            <DollarSign className="w-4 h-4 text-[#FF385C]" />
          </div>
          <div className="text-2xl font-bold text-[#222222]">
            ${stats.platformRevenue.toLocaleString()} USD
          </div>
          <p className="text-[11px] text-[#717171] mt-1 font-medium">Service fees earned</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-[#EBEBEB] shadow-2xs">
          <div className="flex items-center justify-between text-[#717171] text-xs mb-1">
            <span>Active Residences</span>
            <Building className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-[#222222]">
            {stats.activeProperties}
          </div>
          <p className="text-[11px] text-[#717171] mt-1 font-medium">
            {pendingPropertiesList.length} pending approval
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-[#EBEBEB] shadow-2xs">
          <div className="flex items-center justify-between text-[#717171] text-xs mb-1">
            <span>Verified Users</span>
            <Users className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-[#222222]">
            {stats.totalUsers}
          </div>
          <p className="text-[11px] text-[#717171] mt-1 font-medium">Guests & verified hosts</p>
        </div>
      </div>

      {/* 1. OVERVIEW & AUDIT */}
      {activeTab === "overview" && (
        <div className="space-y-8">
          {/* RECENT BOOKINGS MONITOR */}
          <div className="bg-white rounded-3xl border border-[#EBEBEB] p-6 shadow-xs">
            <h3 className="text-sm font-semibold text-[#222222] mb-4">
              Real-time Platform Activity Feed
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F7F7] text-[#717171] text-[10px] uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="py-2.5 px-4">Ref</th>
                    <th className="py-2.5 px-4">Guest</th>
                    <th className="py-2.5 px-4">Residence</th>
                    <th className="py-2.5 px-4">Dates</th>
                    <th className="py-2.5 px-4">Total</th>
                    <th className="py-2.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F7F7F7]">
                  {bookings.slice(0, 5).map((b) => (
                    <tr key={b.id} className="hover:bg-[#F7F7F7]/50">
                      <td className="py-3 px-4 font-mono font-semibold text-[#FF385C]">
                        {b.bookingReference}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#222222]">{b.guestName}</td>
                      <td className="py-3 px-4 text-[#717171] truncate max-w-xs">
                        {b.propertyTitle}
                      </td>
                      <td className="py-3 px-4 text-[#717171]">{b.checkIn} → {b.checkOut}</td>
                      <td className="py-3 px-4 font-semibold text-[#222222]">
                        ${b.pricing.totalPrice} USD
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                            b.status === "confirmed"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-zinc-100 text-zinc-600"
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. MODERATION TAB */}
      {activeTab === "moderation" && (
        <div className="bg-white rounded-3xl border border-[#EBEBEB] p-6 shadow-xs">
          <h3 className="text-sm font-semibold text-[#222222] mb-1">
            Residence Moderation Queue
          </h3>
          <p className="text-xs text-[#717171] mb-6">
            Review submitted properties against the Aura architectural standards before approving for public search.
          </p>

          {properties.length === 0 ? (
            <p className="text-xs text-[#717171]">No properties currently in moderation queue.</p>
          ) : (
            <div className="space-y-4">
              {properties.map((prop) => (
                <div
                  key={prop.id}
                  className="p-4 rounded-2xl border border-[#EBEBEB] bg-[#F7F7F7] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={prop.images[0]}
                      alt={prop.title}
                      className="w-16 h-16 rounded-xl object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-semibold text-[#FF385C]">
                          {prop.category}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded uppercase ${
                            prop.status === "approved"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {prop.status}
                        </span>
                      </div>
                      <h4 className="text-xs font-semibold text-[#222222]">{prop.title}</h4>
                      <p className="text-[11px] text-[#717171]">
                        {prop.location.city}, {prop.location.country} • ${prop.pricePerNight}/night • Hosted by {prop.host.name}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <Link
                      href={`/properties/${prop.id}`}
                      className="px-3 py-1.5 rounded-lg border border-[#EBEBEB] text-xs font-medium text-[#222222] hover:bg-white flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Inspect
                    </Link>
                    {prop.status !== "approved" && (
                      <button
                        onClick={() => handlePropertyStatus(prop.id, "approved")}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium flex items-center gap-1 hover:bg-emerald-700"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve
                      </button>
                    )}
                    {prop.status !== "rejected" && (
                      <button
                        onClick={() => handlePropertyStatus(prop.id, "rejected")}
                        className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 text-xs font-medium hover:bg-rose-50 flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. BOOKINGS TAB */}
      {activeTab === "bookings" && (
        <div className="bg-white rounded-3xl border border-[#EBEBEB] p-6 shadow-xs">
          <h3 className="text-sm font-semibold text-[#222222] mb-4">
            Master Booking Ledger
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F7F7] text-[#717171] text-[10px] uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-2.5 px-4">Ref Code</th>
                  <th className="py-2.5 px-4">Guest</th>
                  <th className="py-2.5 px-4">Property</th>
                  <th className="py-2.5 px-4">Check-in / Check-out</th>
                  <th className="py-2.5 px-4">Total Amount</th>
                  <th className="py-2.5 px-4">Paystack Reference</th>
                  <th className="py-2.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F7F7F7]">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F7F7F7]/50">
                    <td className="py-3 px-4 font-mono font-semibold text-[#FF385C]">
                      {b.bookingReference}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#222222]">{b.guestName}</div>
                      <div className="text-[10px] text-[#B0B0B0]">{b.guestEmail}</div>
                    </td>
                    <td className="py-3 px-4 text-[#717171] truncate max-w-xs">{b.propertyTitle}</td>
                    <td className="py-3 px-4 text-[#717171]">{b.checkIn} → {b.checkOut}</td>
                    <td className="py-3 px-4 font-semibold text-[#222222]">${b.pricing.totalPrice} USD</td>
                    <td className="py-3 px-4 font-mono text-[10px] text-[#B0B0B0]">
                      {b.paymentReference || "pstk_verified_tx"}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          b.status === "confirmed"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-zinc-100 text-zinc-600"
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. USERS TAB */}
      {activeTab === "users" && (
        <div className="bg-white rounded-3xl border border-[#EBEBEB] p-6 shadow-xs">
          <h3 className="text-sm font-semibold text-[#222222] mb-4">
            Platform Users & Verified Hosts Directory
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {users.map((u) => (
              <div
                key={u.id}
                className="p-4 rounded-2xl border border-[#EBEBEB] bg-[#F7F7F7] flex items-center gap-3.5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u.avatar} alt={u.name} className="w-12 h-12 rounded-full object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs font-semibold text-[#222222] truncate">{u.name}</h4>
                    {u.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                  </div>
                  <p className="text-[11px] text-[#717171] truncate">{u.email}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-white border border-[#EBEBEB] text-[#222222]">
                    {u.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
