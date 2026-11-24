"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Booking } from "@/types";
import { CheckCircle2, Calendar, MapPin, ArrowRight, Download, Home } from "lucide-react";
import confetti from "canvas-confetti";

interface ConfirmationModalProps {
  booking: Booking;
  onClose: () => void;
}

export function ConfirmationModal({ booking, onClose }: ConfirmationModalProps) {
  useEffect(() => {
    // Trigger celebratory confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#FF385C", "#222222", "#d4af37", "#f3ebe1"],
      });
    } catch {}
  }, []);

  const handleDownloadCalendar = () => {
    // Generate .ics calendar file content
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Aura Residences//Booking Confirmation//EN
BEGIN:VEVENT
UID:${booking.bookingReference}@aurastays.com
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z
DTSTART;VALUE=DATE:${booking.checkIn.replace(/-/g, "")}
DTEND;VALUE=DATE:${booking.checkOut.replace(/-/g, "")}
SUMMARY:Stay at ${booking.propertyTitle}
DESCRIPTION:Reservation Reference: ${booking.bookingReference}\\nTotal Paid: $${booking.pricing.totalPrice} USD
LOCATION:${booking.propertyLocation}
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute("download", `Aura-Booking-${booking.bookingReference}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#EBEBEB] p-6 sm:p-8 text-center animate-in zoom-in-95 duration-200">
        {/* SUCCESS ICON */}
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4 border border-emerald-100 shadow-sm">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FF385C] block mb-1">
          Reservation Confirmed & Paid
        </span>
        <h2 className="text-2xl font-semibold text-[#222222] mb-2 font-semibold">
          You&apos;re heading to {booking.propertyLocation.split(",")[0]}!
        </h2>
        <p className="text-xs text-[#717171] max-w-sm mx-auto mb-6">
          Your booking confirmation has been issued. Payment was verified via Paystack and held securely in escrow.
        </p>

        {/* BOOKING CODE BADGE */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#F7F7F7] border border-[#EBEBEB] text-xs font-mono font-semibold text-[#222222] mb-6">
          <span>Booking Reference:</span>
          <span className="text-[#FF385C]">{booking.bookingReference}</span>
        </div>

        {/* DETAILS CARD */}
        <div className="bg-[#F7F7F7] rounded-2xl p-4 border border-[#EBEBEB] text-left text-xs space-y-2.5 mb-6">
          <div className="flex items-center gap-2 text-[#222222]">
            <Home className="w-4 h-4 text-[#FF385C] shrink-0" />
            <span className="font-semibold truncate">{booking.propertyTitle}</span>
          </div>
          <div className="flex items-center gap-2 text-[#717171]">
            <MapPin className="w-4 h-4 text-[#B0B0B0] shrink-0" />
            <span>{booking.propertyLocation}</span>
          </div>
          <div className="flex items-center gap-2 text-[#717171]">
            <Calendar className="w-4 h-4 text-[#B0B0B0] shrink-0" />
            <span>
              {booking.checkIn} → {booking.checkOut} ({booking.nights} nights)
            </span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[#EBEBEB] text-[#222222]">
            <span className="text-[#717171]">Amount Paid:</span>
            <span className="font-bold text-sm">${booking.pricing.totalPrice} USD</span>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleDownloadCalendar}
            className="flex-1 py-3 px-4 rounded-xl border border-[#EBEBEB] hover:bg-[#F7F7F7] text-xs font-semibold text-[#222222] flex items-center justify-center gap-2 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Add to Calendar</span>
          </button>

          <Link
            href="/dashboard"
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl bg-[#222222] hover:bg-[#000000] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-md transition-all"
          >
            <span>View in My Trips</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
