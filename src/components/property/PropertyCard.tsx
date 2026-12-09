"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Property } from "@/types";
import { useAuth } from "@/lib/auth-context";
import { useSiteSettings } from "@/lib/site-settings-context";
import { Star, Heart, ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import { createWhatsAppChatUrl, createPropertyInquiryMessage } from "@/lib/whatsapp";

interface PropertyCardProps {
  property: Property;
  priority?: boolean;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const { isFavorited, toggleFavorite } = useAuth();
  const { settings } = useSiteSettings();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const favorited = isFavorited(property.id);

  const images = property.images && property.images.length > 0
    ? property.images
    : ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"];

  const nextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(property.id);
  };

  const hostPhone = property.hostWhatsApp || property.host?.whatsapp || property.host?.phone || settings?.whatsapp?.number;
  const propertyUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/properties/${property.id}`
      : `/properties/${property.id}`;
  const whatsappUrl = createWhatsAppChatUrl(
    hostPhone,
    createPropertyInquiryMessage({
      title: property.title,
      location: `${property.location.city}, ${property.location.country}`,
      url: propertyUrl,
    })
  );

  return (
    <div
      className="group relative flex flex-col cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* IMAGE CONTAINER WITH AIRBNB CAROUSEL & ROUNDED CORNERS */}
      <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#f0f0f0]">
        <Link href={`/properties/${property.id}`} className="block w-full h-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[currentImageIndex]}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500 ease-out"
            loading="lazy"
          />
        </Link>

        {/* GUEST FAVORITE / SUPERHOST BADGE */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
          {property.rating >= 4.95 && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 backdrop-blur-xs text-[#222222] shadow-sm">
              Guest favourite
            </span>
          )}
        </div>

        {/* FAVORITE / WISHLIST HEART BUTTON */}
        <button
          onClick={handleFavoriteClick}
          className="absolute top-3 right-3 p-2 rounded-full transition-all duration-200 z-10 text-white hover:scale-115 active:scale-90"
          aria-label={favorited ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart
            className={`w-6 h-6 stroke-white stroke-2 drop-shadow-md transition-colors ${
              favorited ? "fill-[#FF385C] stroke-[#FF385C] animate-heart" : "fill-black/30"
            }`}
          />
        </button>

        {/* CAROUSEL LEFT/RIGHT CONTROLS ON HOVER */}
        {images.length > 1 && isHovered && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#222222] shadow-md transition-all duration-200 z-10 flex items-center justify-center hover:scale-108"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#222222] shadow-md transition-all duration-200 z-10 flex items-center justify-center hover:scale-108"
              aria-label="Next image"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* CAROUSEL DOTS INDICATOR */}
        {images.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
            {images.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  idx === currentImageIndex ? "w-3 bg-white" : "w-1.5 bg-white/60"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* PROPERTY INFO - AIRBNB TYPOGRAPHY */}
      <div className="mt-3 flex flex-col gap-0.5">
        <Link href={`/properties/${property.id}`} className="flex flex-col gap-0.5">
          {/* ROW 1: LOCATION & RATING */}
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-sm text-[#222222] line-clamp-1">
              {property.location.city}, {property.location.country}
            </h3>
            <div className="flex items-center gap-1 text-xs shrink-0 font-medium text-[#222222]">
              <Star className="w-3.5 h-3.5 fill-[#222222] text-[#222222]" />
              <span>{property.rating.toFixed(2)}</span>
            </div>
          </div>

          {/* ROW 2: PROPERTY NAME / TYPE */}
          <p className="text-xs text-[#717171] line-clamp-1">{property.title}</p>

          {/* ROW 3: AVAILABLE DATES */}
          <p className="text-xs text-[#717171]">
            {property.availableDates || "Available this season"}
          </p>
        </Link>

        {/* ROW 4: PRICE PER NIGHT */}
        <div className="mt-1 flex items-baseline justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-sm font-semibold text-[#222222]">${property.pricePerNight}</span>
            <span className="text-xs text-[#222222] font-normal">night</span>
          </div>

          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Enquire on WhatsApp"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#25D366] hover:text-[#1EBE5D]"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
          ) : (
            <span className="text-[11px] text-[#B0B0B0]">Enquire</span>
          )}
        </div>
      </div>
    </div>
  );
}
