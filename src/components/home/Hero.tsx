"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, MapPin, BedDouble, Bath, Square, MessageCircle } from "lucide-react";
import type { Property } from "@/types";
import { useSiteSettings } from "@/lib/site-settings-context";
import { createWhatsAppChatUrl, DEFAULT_SUPPORT_MESSAGE } from "@/lib/whatsapp";

export function Hero({ featured }: { featured?: Property | null }) {
  const { settings } = useSiteSettings();
  const wa = settings?.whatsapp;
  const waUrl = wa?.enabled ? createWhatsAppChatUrl(wa.number, wa.greeting || DEFAULT_SUPPORT_MESSAGE) : "";
  const heroImage = featured?.images?.[0] || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1800&q=80";

  return (
    <section className="relative min-h-[88vh] flex items-end overflow-hidden bg-[#1a1a1a]">
      {/* Background */}
      <div className="absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={heroImage} alt={featured?.title || "Luxury property"} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/45 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-32 pb-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          {/* Left copy */}
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/80 mb-5">
              <span className="w-8 h-px bg-[#FF385C]" />
              Premium Properties & Markets
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.05] tracking-tight max-w-3xl">
              Find a place
              <span className="block text-white/90">you&apos;ll love to call home.</span>
            </h1>
            <p className="mt-6 text-base sm:text-lg text-white/80 max-w-xl leading-relaxed">
              Discover curated residences and stay informed with our financial markets desk. Explore freely and contact us directly on WhatsApp for personalised assistance.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/explore" className="inline-flex items-center gap-2 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white px-7 py-3.5 text-sm font-semibold transition-colors shadow-lg">
                Explore Properties
                <ArrowRight className="w-4 h-4" />
              </Link>
              {waUrl ? (
                <a href={waUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white px-7 py-3.5 text-sm font-semibold transition-colors">
                  <MessageCircle className="w-4 h-4" />
                  Chat on WhatsApp
                </a>
              ) : (
                <Link href="/contact" className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white px-7 py-3.5 text-sm font-semibold transition-colors">
                  Contact Us
                </Link>
              )}
            </div>

            <div className="mt-10 flex items-center gap-8 text-white/80">
              <div>
                <p className="text-2xl font-semibold text-white">Curated</p>
                <p className="text-[11px] uppercase tracking-wider mt-0.5">Property collection</p>
              </div>
              <div className="w-px h-10 bg-white/20" />
              <div>
                <p className="text-2xl font-semibold text-white">Direct</p>
                <p className="text-[11px] uppercase tracking-wider mt-0.5">WhatsApp support</p>
              </div>
              <div className="w-px h-10 bg-white/20 hidden sm:block" />
              <div className="hidden sm:block">
                <p className="text-2xl font-semibold text-white">Global</p>
                <p className="text-[11px] uppercase tracking-wider mt-0.5">Market insights</p>
              </div>
            </div>
          </div>

          {/* Floating property card */}
          {featured && (
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-7 max-w-md ml-auto border border-white/20">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#FFF1F3] text-[#FF385C] text-[10px] font-semibold uppercase tracking-wider">Featured Property</span>
                  <span className="text-[11px] text-[#717171]">{featured.propertyType}</span>
                </div>
                <h2 className="text-xl font-semibold text-[#222222] leading-snug">{featured.title}</h2>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-[#717171]">
                  <MapPin className="w-3.5 h-3.5 text-[#FF385C]" />
                  {featured.location.city}, {featured.location.country}
                </p>
                <p className="mt-4 text-sm text-[#717171] leading-relaxed line-clamp-3">{featured.description}</p>

                <div className="mt-5 flex items-center gap-5 text-xs text-[#717171]">
                  <span className="flex items-center gap-1.5"><BedDouble className="w-4 h-4 text-[#222222]" />{featured.specs.bedrooms} Beds</span>
                  <span className="flex items-center gap-1.5"><Bath className="w-4 h-4 text-[#222222]" />{featured.specs.bathrooms} Baths</span>
                  <span className="flex items-center gap-1.5"><Square className="w-4 h-4 text-[#222222]" />{featured.specs.maxGuests} Guests</span>
                </div>

                <div className="mt-6 pt-5 border-t border-[#EBEBEB] flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#717171]">Starting from</p>
                    <p className="text-2xl font-semibold text-[#222222]">${featured.pricePerNight.toLocaleString()} <span className="text-sm font-normal text-[#717171]">/ night</span></p>
                  </div>
                  <Link href={`/properties/${featured.id}`} className="inline-flex items-center gap-2 rounded-xl bg-[#222222] hover:bg-black text-white px-5 py-3 text-xs font-semibold transition-colors">
                    View Property
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
