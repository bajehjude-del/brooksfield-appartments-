"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Property, Review, Booking, BookingPricing } from "@/types";
import { PropertyGallery } from "@/components/property/PropertyGallery";
import { BookingWidget } from "@/components/booking/BookingWidget";
import { CheckoutModal } from "@/components/booking/CheckoutModal";
import { ConfirmationModal } from "@/components/booking/ConfirmationModal";
import { PropertyMap } from "@/components/property/PropertyMap";
import { useAuth } from "@/lib/auth-context";
import {
  Star,
  MapPin,
  Heart,
  Share2,
  ShieldCheck,
  Check,
  Clock,
  Sparkles,
  Bed,
  Bath,
  Users,
} from "lucide-react";
import { AMENITIES_LIST } from "@/lib/mock-data";
import { createPropertyInquiryMessage, createWhatsAppChatUrl } from "@/lib/whatsapp";

export default function PropertyDetailsPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { isFavorited, toggleFavorite } = useAuth();

  const [property, setProperty] = useState<Property | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // Booking Checkout & Confirmation Modal state
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [bookingDetails, setBookingDetails] = useState<{
    checkIn: string;
    checkOut: string;
    nights: number;
    guests: { adults: number; children: number; infants: number };
    pricing: BookingPricing;
  } | null>(null);

  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    async function loadProperty() {
      if (!id) return;
      setLoading(true);
      try {
        const res = await fetch(`/api/properties/${id}`);
        const data = await res.json();
        if (data.success) {
          setProperty(data.data);
          setReviews(data.data.reviews || []);
        }
      } catch (err) {
        console.error("Failed to load property:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProperty();
  }, [id]);

  if (loading) {
    return (
      <div className="pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-[#EBEBEB] rounded-xl w-1/3" />
          <div className="h-4 bg-[#EBEBEB] rounded-md w-1/4" />
          <div className="h-[450px] bg-[#EBEBEB] rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="pt-36 pb-24 text-center max-w-md mx-auto">
        <h2 className="text-xl font-bold text-[#222222]">Residence Not Found</h2>
        <p className="text-xs text-[#717171] mt-2 mb-6">
          The requested property could not be located or may have been archived.
        </p>
        <button
          onClick={() => router.push("/explore")}
          className="px-5 py-2.5 rounded-xl bg-[#222222] text-white text-xs font-semibold"
        >
          Return to Explore
        </button>
      </div>
    );
  }

  const favorited = isFavorited(property.id);
  const hostWhatsappUrl = createWhatsAppChatUrl(
    property.hostWhatsApp || property.host?.whatsapp,
    createPropertyInquiryMessage(
      property.title,
      `${property.location.city}, ${property.location.country}`
    )
  );

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  const handleInitiateBooking = (
    checkIn: string,
    checkOut: string,
    nights: number,
    guests: { adults: number; children: number; infants: number },
    pricing: BookingPricing
  ) => {
    setBookingDetails({ checkIn, checkOut, nights, guests, pricing });
    setIsCheckoutOpen(true);
  };

  const handleBookingSuccess = (booking: Booking) => {
    setIsCheckoutOpen(false);
    setConfirmedBooking(booking);
  };

  return (
    <div className="pt-24 pb-24 bg-[#F7F7F7] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* HEADER: TITLE, RATING, SHARE & SAVE */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#222222] text-[#FF385C] uppercase tracking-wider">
                {property.propertyType}
              </span>
              {property.host.isSuperhost && (
                <span className="flex items-center gap-1 text-[11px] font-medium text-[#222222]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#FF385C]" />
                  Curated Superhost
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-light text-[#222222] font-semibold">
              {property.title}
            </h1>

            <div className="flex items-center gap-3 text-xs text-[#717171] mt-2">
              <div className="flex items-center gap-1 font-semibold text-[#222222]">
                <Star className="w-3.5 h-3.5 fill-[#222222] text-[#222222]" />
                <span>{property.rating.toFixed(2)}</span>
                <span className="text-[#B0B0B0] font-normal">
                  ({property.reviewsCount} verified reviews)
                </span>
              </div>
              <span>•</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#B0B0B0]" />
                {property.location.address}, {property.location.city}, {property.location.country}
              </span>
            </div>
          </div>

          {/* WHATSAPP, SHARE & FAVORITE BUTTONS */}
          <div className="flex items-center gap-2 flex-wrap">
            {hostWhatsappUrl ? (
              <a
                href={hostWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-semibold shadow-sm hover:shadow-md transition-all hover:scale-[1.02]"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                  <path d="M17.472 14.382c-.301-.15-1.782-.879-2.058-.98-.276-.101-.476-.15-.677.15-.201.301-.777.98-.953 1.18-.176.2-.351.226-.652.075-.301-.15-1.272-.469-2.423-1.495-.896-.799-1.501-1.787-1.677-2.088-.176-.301-.019-.464.132-.614.136-.135.301-.351.452-.527.15-.176.201-.301.301-.502.101-.201.05-.376-.025-.527-.075-.15-.677-1.631-.928-2.233-.244-.585-.492-.506-.677-.515l-.577-.01c-.201 0-.527.075-.803.376s-1.054 1.029-1.054 2.509c0 1.48 1.079 2.909 1.229 3.109.15.201 2.124 3.243 5.145 4.549.719.311 1.28.497 1.718.636.723.23 1.381.198 1.901.12.58-.087 1.782-.728 2.033-1.43.251-.702.251-1.304.176-1.43-.075-.125-.276-.201-.577-.351zM12.04 2C6.516 2 2.028 6.488 2.028 12.012c0 1.996.586 3.864 1.603 5.441L2 22l4.698-1.583c1.521.928 3.3 1.464 5.202 1.464 5.524 0 10.012-4.488 10.012-10.012C21.912 6.488 17.564 2 12.04 2z" />
                </svg>
                Chat with Host on WhatsApp
              </a>
            ) : (
              <button
                type="button"
                disabled
                title="This host has not added a WhatsApp number yet"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F7F7F7] text-[#B0B0B0] text-xs font-semibold border border-[#EBEBEB] cursor-not-allowed"
              >
                WhatsApp unavailable
              </button>
            )}
            <button
              onClick={handleShare}
              className="px-3.5 py-2 rounded-xl border border-[#EBEBEB] bg-white hover:bg-[#F7F7F7] text-xs font-semibold text-[#222222] flex items-center gap-1.5 shadow-2xs transition-all"
            >
              <Share2 className="w-3.5 h-3.5 text-[#717171]" />
              <span>{copiedShare ? "Link copied!" : "Share"}</span>
            </button>

            <button
              onClick={() => toggleFavorite(property.id)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-all ${
                favorited
                  ? "bg-rose-50 border-rose-200 text-rose-600"
                  : "border-[#EBEBEB] bg-white hover:bg-[#F7F7F7] text-[#222222]"
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${favorited ? "fill-current" : ""}`} />
              <span>{favorited ? "Saved" : "Save"}</span>
            </button>
          </div>
        </div>

        {/* 5-IMAGE MOSAIC GALLERY */}
        <PropertyGallery images={property.images} title={property.title} />

        {/* MAIN DETAILS & BOOKING SIDEBAR GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mt-12 items-start">
          {/* LEFT COLUMN: RESIDENCE SPECS, HOST, DESCRIPTION, AMENITIES, REVIEWS */}
          <div className="lg:col-span-8 space-y-10">
            {/* HOST & SPECS HEADER CARD */}
            <div className="flex items-center justify-between pb-8 border-b border-[#EBEBEB]">
              <div>
                <h2 className="text-lg font-semibold text-[#222222]">
                  Hosted by {property.host.name}
                </h2>
                <p className="text-xs text-[#717171] mt-0.5">
                  Host joined {property.host.joinedDate} • Identity Verified
                </p>

                {/* SPECS BADGES */}
                <div className="flex items-center gap-4 text-xs text-[#222222] mt-3">
                  <span className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#FF385C]" />
                    {property.specs.maxGuests} guests
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1.5">
                    <Bed className="w-3.5 h-3.5 text-[#FF385C]" />
                    {property.specs.bedrooms} bedrooms ({property.specs.beds} beds)
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1.5">
                    <Bath className="w-3.5 h-3.5 text-[#FF385C]" />
                    {property.specs.bathrooms} baths
                  </span>
                </div>
              </div>

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={property.host.avatar}
                alt={property.host.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md"
              />
            </div>

            {/* CURATED HIGHLIGHTS */}
            <div className="space-y-4 pb-8 border-b border-[#EBEBEB]">
              <div className="flex items-start gap-3.5">
                <Sparkles className="w-5 h-5 text-[#FF385C] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-semibold text-[#222222]">Architectural Signature</h3>
                  <p className="text-xs text-[#717171] mt-0.5">
                    Handpicked by our architecture board for design distinction, authentic materials, and lighting geometry.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <Clock className="w-5 h-5 text-[#FF385C] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-semibold text-[#222222]">Seamless Digital Check-in</h3>
                  <p className="text-xs text-[#717171] mt-0.5">
                    Keyless encrypted keypad entry or private personal concierge greeting on arrival.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <ShieldCheck className="w-5 h-5 text-[#FF385C] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-semibold text-[#222222]">Aura Verified Escrow</h3>
                  <p className="text-xs text-[#717171] mt-0.5">
                    Your payment remains securely protected in Paystack escrow until 24 hours after check-in.
                  </p>
                </div>
              </div>
            </div>

            {/* DESCRIPTION */}
            <div className="pb-8 border-b border-[#EBEBEB]">
              <h3 className="text-base font-semibold text-[#222222] mb-3">About this residence</h3>
              <p className="text-sm text-[#4b515d] leading-relaxed whitespace-pre-line font-light">
                {property.description}
              </p>
            </div>

            {/* AMENITIES */}
            <div className="pb-8 border-b border-[#EBEBEB]">
              <h3 className="text-base font-semibold text-[#222222] mb-4">What this space offers</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {property.amenities.map((amenityId) => {
                  const item = AMENITIES_LIST.find((a) => a.id === amenityId);
                  return (
                    <div
                      key={amenityId}
                      className="flex items-center gap-2.5 text-xs text-[#222222] p-2.5 rounded-xl bg-white border border-[#EBEBEB]"
                    >
                      <Check className="w-3.5 h-3.5 text-[#FF385C] shrink-0" />
                      <span>{item ? item.label : amenityId}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* HOUSE RULES & CHECK-IN TIMES */}
            <div className="pb-8 border-b border-[#EBEBEB]">
              <h3 className="text-base font-semibold text-[#222222] mb-3">House Rules & Stay Policies</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#717171]">
                {property.houseRules.map((rule, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF385C] shrink-0" />
                    <span>{rule}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* LOCATION MAP */}
            <div className="pb-8 border-b border-[#EBEBEB]">
              <h3 className="text-base font-semibold text-[#222222] mb-2">Location & Neighborhood</h3>
              <p className="text-xs text-[#717171] mb-4">
                {property.location.address}, {property.location.city}, {property.location.country}
              </p>
              <div className="h-80 w-full rounded-2xl overflow-hidden border border-[#EBEBEB]">
                <PropertyMap
                  properties={[property]}
                  center={[property.location.lat, property.location.lng]}
                  zoom={14}
                />
              </div>
            </div>

            {/* GUEST REVIEWS */}
            <div>
              <div className="flex items-center gap-2 mb-6">
                <Star className="w-5 h-5 fill-[#222222] text-[#222222]" />
                <h3 className="text-lg font-semibold text-[#222222]">
                  {property.rating.toFixed(2)} • {reviews.length} Verified Reviews
                </h3>
              </div>

              {reviews.length === 0 ? (
                <p className="text-xs text-[#717171]">No reviews yet for this new residence.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="bg-white p-5 rounded-2xl border border-[#EBEBEB] shadow-2xs space-y-3"
                    >
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={rev.author.avatar}
                          alt={rev.author.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <p className="text-xs font-semibold text-[#222222]">{rev.author.name}</p>
                          <p className="text-[10px] text-[#B0B0B0]">
                            {rev.author.location} • {rev.author.date}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-[#4b515d] leading-relaxed font-light">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: STICKY BOOKING PANEL */}
          <div className="lg:col-span-4">
            <BookingWidget
              property={property}
              onInitiateBooking={handleInitiateBooking}
            />
          </div>
        </div>
      </div>

      {/* CHECKOUT MODAL (PAYSTACK) */}
      {bookingDetails && (
        <CheckoutModal
          property={property}
          checkIn={bookingDetails.checkIn}
          checkOut={bookingDetails.checkOut}
          nights={bookingDetails.nights}
          guests={bookingDetails.guests}
          pricing={bookingDetails.pricing}
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          onSuccess={handleBookingSuccess}
        />
      )}

      {/* CONFIRMATION CELEBRATION MODAL */}
      {confirmedBooking && (
        <ConfirmationModal
          booking={confirmedBooking}
          onClose={() => setConfirmedBooking(null)}
        />
      )}
    </div>
  );
}
