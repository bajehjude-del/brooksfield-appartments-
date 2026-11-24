"use client";

import React, { useState } from "react";
import { Property, BookingPricing, Booking } from "@/types";
import { useAuth } from "@/lib/auth-context";
import { X, CreditCard, Building2, Smartphone, Lock, AlertCircle, ArrowRight } from "lucide-react";

interface CheckoutModalProps {
  property: Property;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: { adults: number; children: number; infants: number };
  pricing: BookingPricing;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (booking: Booking) => void;
}

export function CheckoutModal({
  property,
  checkIn,
  checkOut,
  nights,
  guests,
  pricing,
  isOpen,
  onClose,
  onSuccess,
}: CheckoutModalProps) {
  const { user } = useAuth();

  // Guest details form state
  const [guestName, setGuestName] = useState(user?.name || "Elena Rostova");
  const [guestEmail, setGuestEmail] = useState(user?.email || "guest@aurastays.com");
  const [guestPhone, setGuestPhone] = useState(user?.phone || "+1 (555) 234-8901");
  const [specialRequests, setSpecialRequests] = useState("");

  // Payment tab: card, bank_transfer, ussd
  const [paymentChannel, setPaymentChannel] = useState<"card" | "bank_transfer" | "ussd">("card");
  const [cardNumber, setCardNumber] = useState("4084 0848 1024 8832");
  const [cardExpiry, setCardExpiry] = useState("12/28");
  const [cardCvv, setCardCvv] = useState("382");

  // Loading and error states
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const totalGuests = guests.adults + guests.children;

  const handlePayAndConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setErrorMessage(null);

    try {
      // Step 1: Initialize transaction with Paystack API route
      const initRes = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: guestEmail,
          amount: pricing.totalPrice,
          propertyId: property.id,
          checkIn,
          checkOut,
          metadata: {
            guestName,
            propertyTitle: property.title,
            nights,
          },
        }),
      });

      const initData = await initRes.json();
      if (!initData.success) {
        throw new Error(initData.error || "Payment initialization failed");
      }

      const paystackReference = initData.data.reference;

      // Step 2: Create booking record in database
      const bookingPayload = {
        propertyId: property.id,
        propertyTitle: property.title,
        propertyImage: property.images[0] || "",
        propertyLocation: `${property.location.city}, ${property.location.country}`,
        guestId: user?.id || "usr_guest_01",
        guestName,
        guestEmail,
        guestPhone,
        checkIn,
        checkOut,
        nights,
        guests,
        pricing,
        status: "pending" as const,
        paymentStatus: "pending" as const,
        paymentReference: paystackReference,
        specialRequests,
      };

      const bookingRes = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingPayload),
      });

      const bookingResult = await bookingRes.json();
      if (!bookingResult.success) {
        throw new Error(bookingResult.error || "Booking creation failed");
      }

      const newBooking: Booking = bookingResult.data;

      // Step 3: Verify transaction securely with Paystack backend endpoint
      const verifyRes = await fetch("/api/paystack/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: paystackReference,
          bookingId: newBooking.id,
          expectedAmount: pricing.totalPrice,
        }),
      });

      const verifyData = await verifyRes.json();
      if (!verifyData.success) {
        throw new Error(verifyData.error || "Payment verification failed");
      }

      // Updated booking is now confirmed and paid
      const confirmedBooking: Booking = {
        ...newBooking,
        status: "confirmed",
        paymentStatus: "paid",
      };

      setIsProcessing(false);
      onSuccess(confirmedBooking);
    } catch (err: unknown) {
      setIsProcessing(false);
      const msg = err instanceof Error ? err.message : "An error occurred during booking.";
      setErrorMessage(msg);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[92vh] bg-white rounded-3xl shadow-2xl border border-[#EBEBEB] flex flex-col overflow-hidden">
        {/* HEADER */}
        <div className="px-6 py-4 border-b border-[#EBEBEB] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#222222] text-[#FF385C] flex items-center justify-center font-semibold text-sm font-bold">
              A
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#222222]">Complete Your Reservation</h2>
              <p className="text-[10px] text-[#717171]">Secured by Paystack & Aura Escrow</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#717171] hover:text-[#222222] hover:bg-[#F7F7F7] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* PROPERTY MINI SUMMARY */}
          <div className="flex gap-4 p-4 rounded-2xl bg-[#F7F7F7] border border-[#EBEBEB]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={property.images[0]}
              alt={property.title}
              className="w-20 h-20 rounded-xl object-cover shrink-0"
            />
            <div className="flex-1 min-w-0">
              <h3 className="text-xs font-semibold text-[#222222] truncate">{property.title}</h3>
              <p className="text-[11px] text-[#717171] mt-0.5">
                {property.location.city}, {property.location.country}
              </p>
              <div className="flex items-center gap-3 text-[11px] text-[#B0B0B0] mt-2">
                <span>{checkIn} → {checkOut}</span>
                <span>•</span>
                <span>{nights} {nights === 1 ? "night" : "nights"}</span>
                <span>•</span>
                <span>{totalGuests} {totalGuests === 1 ? "guest" : "guests"}</span>
              </div>
            </div>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* GUEST INFORMATION */}
          <form id="checkout-form" onSubmit={handlePayAndConfirm} className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#222222]">
              1. Guest Information
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-medium text-[#717171] block mb-1">Primary Guest Name</label>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  required
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222]"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#717171] block mb-1">Email for Confirmation</label>
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  required
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222]"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#717171] block mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  required
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222]"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#717171] block mb-1">Special Arrival Requests</label>
                <input
                  type="text"
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="e.g. Late check-in, boat transfer"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222]"
                />
              </div>
            </div>

            <hr className="border-[#F7F7F7] my-4" />

            {/* PAYMENT METHOD SELECTION */}
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#222222]">
              2. Payment Method (Paystack Gateway)
            </h4>

            {/* PAYMENT METHOD TABS */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentChannel("card")}
                className={`py-2 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-1.5 transition-all ${
                  paymentChannel === "card"
                    ? "bg-[#222222] text-white border-[#222222]"
                    : "border-[#EBEBEB] text-[#717171] hover:bg-[#F7F7F7]"
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Card</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentChannel("bank_transfer")}
                className={`py-2 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-1.5 transition-all ${
                  paymentChannel === "bank_transfer"
                    ? "bg-[#222222] text-white border-[#222222]"
                    : "border-[#EBEBEB] text-[#717171] hover:bg-[#F7F7F7]"
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Bank Transfer</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentChannel("ussd")}
                className={`py-2 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-1.5 transition-all ${
                  paymentChannel === "ussd"
                    ? "bg-[#222222] text-white border-[#222222]"
                    : "border-[#EBEBEB] text-[#717171] hover:bg-[#F7F7F7]"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>USSD</span>
              </button>
            </div>

            {/* CARD DETAILS INPUTS */}
            {paymentChannel === "card" && (
              <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-[#EBEBEB] space-y-3">
                <div>
                  <label className="text-[11px] font-medium text-[#717171] block mb-1">Card Number</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4084 0000 0000 0000"
                    required
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] bg-white focus:outline-none focus:border-[#222222]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-medium text-[#717171] block mb-1">Expiration</label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      required
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] bg-white focus:outline-none focus:border-[#222222]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-medium text-[#717171] block mb-1">CVV</label>
                    <input
                      type="password"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="123"
                      maxLength={4}
                      required
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#EBEBEB] bg-white focus:outline-none focus:border-[#222222]"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentChannel === "bank_transfer" && (
              <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-[#EBEBEB] text-xs text-[#717171] space-y-2">
                <p className="font-semibold text-[#222222]">Direct Bank Wire via Paystack</p>
                <p>A dynamic virtual account number will be allocated upon booking authorization. Funds are securely locked in escrow until verified.</p>
              </div>
            )}

            {paymentChannel === "ussd" && (
              <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-[#EBEBEB] text-xs text-[#717171] space-y-2">
                <p className="font-semibold text-[#222222]">Instant USSD Payment Code</p>
                <p>Dial *737*... or your local banking code to authorize instant settlement.</p>
              </div>
            )}

            {/* SUMMARY TOTAL */}
            <div className="p-4 rounded-2xl bg-[#f5f3ef] flex items-center justify-between text-xs">
              <span className="font-medium text-[#717171]">Total due today:</span>
              <span className="text-lg font-bold text-[#222222]">${pricing.totalPrice} USD</span>
            </div>
          </form>
        </div>

        {/* FOOTER */}
        <div className="px-6 py-4 border-t border-[#EBEBEB] bg-[#F7F7F7] flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] text-[#717171]">
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            <span>256-bit TLS Encryption</span>
          </div>

          <button
            type="submit"
            form="checkout-form"
            disabled={isProcessing}
            className="px-6 py-2.5 rounded-xl bg-[#222222] hover:bg-[#000000] text-white text-xs font-semibold shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {isProcessing ? (
              "Verifying with Paystack..."
            ) : (
              <>
                <span>Confirm & Pay ${pricing.totalPrice}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
