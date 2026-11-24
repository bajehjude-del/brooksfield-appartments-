"use client";

import React from "react";
import Link from "next/link";
import { FEATURED_DESTINATIONS } from "@/lib/mock-data";
import { ArrowUpRight, Sparkles } from "lucide-react";

export function FeaturedDestinations() {
  return (
    <section className="py-16 md:py-24 bg-[#F7F7F7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FF385C] mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Inspiring Destinations
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-light text-[#222222] font-semibold">
              Curated Escapes for the <span className="font-semibold italic">Modern Nomad</span>
            </h2>
          </div>
          <Link
            href="/explore"
            className="mt-4 md:mt-0 inline-flex items-center gap-1.5 text-xs font-semibold text-[#222222] hover:text-[#FF385C] transition-colors group"
          >
            <span>Explore all destinations</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURED_DESTINATIONS.map((dest) => (
            <Link
              key={dest.id}
              href={`/explore?location=${encodeURIComponent(dest.name)}`}
              className="group relative h-80 rounded-3xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={dest.image}
                alt={dest.name}
                className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-6 text-white flex items-end justify-between">
                <div>
                  <span className="text-[11px] font-medium text-[#FF385C] tracking-wider uppercase">
                    {dest.country}
                  </span>
                  <h3 className="text-xl font-semibold text-white drop-shadow-xs">
                    {dest.name}
                  </h3>
                  <p className="text-xs text-white/80 font-light mt-0.5">
                    {dest.tagline}
                  </p>
                </div>
                <div className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center group-hover:bg-white group-hover:text-[#222222] transition-all">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>

              <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full text-[10px] font-medium bg-black/40 backdrop-blur-md text-white border border-white/20">
                {dest.propertiesCount} stays
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
