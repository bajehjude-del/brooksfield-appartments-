"use client";

import React, { useEffect, useState } from "react";
import { Property } from "@/types";
import { Star, ChevronDown, ShieldCheck, MessageCircle } from "lucide-react";
import { useSiteSettings } from "@/lib/site-settings-context";
import { createPropertyInquiryMessage, createWhatsAppChatUrl } from "@/lib/whatsapp";

interface BookingWidgetProps {
  property: Property;
  onSelectionChange?: (selection: {
    checkIn: string;
    checkOut: string;
    guests: { adults: number; children: number; infants: number };
  }) => void;
}

export function BookingWidget({
  property,
  onSelectionChange,
}: BookingWidgetProps) {
  const { settings } = useSiteSettings();
  // Default check-in tomorrow, check-out in 4 days
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultIn = tomorrow.toISOString().split("T")[0];

  const future = new Date();
  future.setDate(future.getDate() + 5);
  const defaultOut = future.toISOString().split("T")[0];

  const [checkIn, setCheckIn] = useState(defaultIn);
  const [checkOut, setCheckOut] = useState(defaultOut);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants] = useState(0);
  const [isGuestsOpen, setIsGuestsOpen] = useState(false);

  // Calculate nights
  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn).getTime();
    const end = new Date(checkOut).getTime();
    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  const nights = calculateNights();
  const basePrice = nights * property.pricePerNight;
  const cleaningFee = property.cleaningFee || 0;
  const serviceFee = Math.round(basePrice * (property.serviceFeePercent / 100));
  const totalPrice = basePrice + cleaningFee + serviceFee;

  const totalGuests = adults + children;

  useEffect(() => {
    onSelectionChange?.({
      checkIn,
      checkOut,
      guests: { adults, children, infants },
    });
  }, [checkIn, checkOut, adults, children, infants, onSelectionChange]);

  const enquiryMessage = createPropertyInquiryMessage({
    title: property.title,
    location: `${property.location.city}, ${property.location.country}`,
    url: typeof window !== "undefined" ? window.location.href : undefined,
    checkIn: checkIn || undefined,
    checkOut: checkOut || undefined,
    guests: totalGuests || undefined,
  });
  const whatsappUrl =
    settings?.whatsapp?.enabled
      ? createWhatsAppChatUrl(settings.whatsapp.number, enquiryMessage)
      : "";

  return (
    <>
      {/* DESKTOP STICKY BOOKING PANEL */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#EBEBEB] shadow-xl sticky top-24">
        {/* PRICE HEADER */}
        <div className="flex items-baseline justify-between mb-6 pb-4 border-b border-[#F7F7F7]">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-[#222222]">
              ${property.pricePerNight}
            </span>
            <span className="text-xs text-[#717171]">/ night</span>
          </div>

          <div className="flex items-center gap-1 text-xs font-semibold text-[#222222]">
            <Star className="w-3.5 h-3.5 fill-[#222222] text-[#222222]" />
            <span>{property.rating.toFixed(2)}</span>
            <span className="text-[#B0B0B0] font-normal text-[11px]">
              ({property.reviewsCount})
            </span>
          </div>
        </div>

        {/* DATE & GUEST PICKER BOX */}
        <div className="rounded-2xl border border-[#EBEBEB] overflow-hidden mb-5">
          <div className="grid grid-cols-2 divide-x divide-[#EBEBEB] border-b border-[#EBEBEB]">
            <div className="p-3">
              <label htmlFor="widget-check-in" className="text-[10px] font-bold text-[#222222] uppercase tracking-wider block mb-0.5">
                Check-in
              </label>
              <input
                id="widget-check-in"
                type="date"
                value={checkIn}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full text-xs text-[#222222] bg-transparent focus:outline-none cursor-pointer"
              />
            </div>
            <div className="p-3">
              <label htmlFor="widget-check-out" className="text-[10px] font-bold text-[#222222] uppercase tracking-wider block mb-0.5">
                Check-out
              </label>
              <input
                id="widget-check-out"
                type="date"
                value={checkOut}
                min={checkIn}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full text-xs text-[#222222] bg-transparent focus:outline-none cursor-pointer"
              />
            </div>
          </div>

          {/* GUESTS SELECTOR */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsGuestsOpen(!isGuestsOpen)}
              className="w-full p-3 text-left flex items-center justify-between hover:bg-[#F7F7F7] transition-colors"
            >
              <div>
                <span className="text-[10px] font-bold text-[#222222] uppercase tracking-wider block mb-0.5">
                  Guests
                </span>
                <span className="text-xs text-[#222222]">
                  {totalGuests} {totalGuests === 1 ? "guest" : "guests"}
                  {infants > 0 ? `, ${infants} infant` : ""}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-[#B0B0B0]" />
            </button>

            {isGuestsOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-2xl shadow-xl border border-[#EBEBEB] p-4 z-20 animate-in fade-in duration-150">
                <div className="flex items-center justify-between py-2 border-b border-[#F7F7F7]">
                  <div>
                    <p className="text-xs font-semibold text-[#222222]">Adults</p>
                    <p className="text-[10px] text-[#B0B0B0]">Age 13+</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setAdults(Math.max(1, adults - 1))}
                      disabled={adults <= 1}
                      className="w-6 h-6 rounded-full border border-[#EBEBEB] text-xs font-bold disabled:opacity-30"
                    >
                      -
                    </button>
                    <span className="text-xs font-semibold">{adults}</span>
                    <button
                      type="button"
                      onClick={() => setAdults(adults + 1)}
                      disabled={totalGuests >= property.specs.maxGuests}
                      className="w-6 h-6 rounded-full border border-[#EBEBEB] text-xs font-bold disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-xs font-semibold text-[#222222]">Children</p>
                    <p className="text-[10px] text-[#B0B0B0]">Ages 2–12</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setChildren(Math.max(0, children - 1))}
                      disabled={children <= 0}
                      className="w-6 h-6 rounded-full border border-[#EBEBEB] text-xs font-bold disabled:opacity-30"
                    >
                      -
                    </button>
                    <span className="text-xs font-semibold">{children}</span>
                    <button
                      type="button"
                      onClick={() => setChildren(children + 1)}
                      disabled={totalGuests >= property.specs.maxGuests}
                      className="w-6 h-6 rounded-full border border-[#EBEBEB] text-xs font-bold disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsGuestsOpen(false)}
                  className="w-full mt-2 py-1.5 text-center text-xs font-semibold text-[#222222] hover:underline"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>

        {/* WHATSAPP ENQUIRY CTA (showcase only - no online booking) */}
        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-sm font-semibold shadow-md transition-all duration-200 flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            Enquire on WhatsApp
          </a>
        ) : (
          <button
            type="button"
            disabled
            className="w-full py-3.5 rounded-2xl bg-[#EBEBEB] text-[#717171] text-sm font-semibold cursor-not-allowed"
            title="WhatsApp contact is being configured"
          >
            Enquire on WhatsApp
          </button>
        )}

        <p className="text-[11px] text-center text-[#B0B0B0] mt-2.5">
          No online booking or payment on this website. Contact us on WhatsApp for availability, pricing, and next steps.
        </p>

        {/* PRICE BREAKDOWN */}
        {nights > 0 && (
          <div className="mt-6 pt-5 border-t border-[#F7F7F7] space-y-3 text-xs">
            <div className="flex justify-between text-[#717171]">
              <span className="underline decoration-dotted cursor-pointer">
                ${property.pricePerNight} × {nights} nights
              </span>
              <span className="font-medium text-[#222222]">${basePrice}</span>
            </div>

            <div className="flex justify-between text-[#717171]">
              <span className="underline decoration-dotted cursor-pointer">Cleaning fee</span>
              <span className="font-medium text-[#222222]">${cleaningFee}</span>
            </div>

            <div className="flex justify-between text-[#717171]">
              <span className="underline decoration-dotted cursor-pointer">Brooksfield service fee</span>
              <span className="font-medium text-[#222222]">${serviceFee}</span>
            </div>

            <hr className="border-[#F7F7F7]" />

            <div className="flex justify-between text-sm font-bold text-[#222222] pt-1">
              <span>Total booking price</span>
              <span className="text-base">${totalPrice}</span>
            </div>
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-[#F7F7F7] flex items-center gap-2 text-[11px] text-[#717171]">
          <ShieldCheck className="w-4 h-4 text-[#FF385C] shrink-0" />
          <span>Verified listings · Direct communication with our team via WhatsApp</span>
        </div>
      </div>

      {/* MOBILE FLOATING BOTTOM BAR */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EBEBEB] p-4 flex items-center justify-between shadow-2xl">
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-bold text-[#222222]">${property.pricePerNight}</span>
            <span className="text-xs text-[#717171]">/ night</span>
          </div>
          <p className="text-[11px] text-[#717171]">
            {checkIn} – {checkOut} {nights > 0 ? `(${nights} nights)` : ""}
          </p>
        </div>

        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-xl bg-[#25D366] text-white text-xs font-semibold shadow-md inline-flex items-center gap-2"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Enquire
          </a>
        ) : (
          <span className="px-5 py-2.5 rounded-xl bg-[#EBEBEB] text-[#717171] text-xs font-semibold">
            Enquire
          </span>
        )}
      </div>
    </>
  );
}
