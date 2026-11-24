"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Property } from "@/types";
import { PropertyCard } from "@/components/property/PropertyCard";
import { ArrowRight, Sparkles } from "lucide-react";

interface PopularStaysProps {
  properties: Property[];
}

export function PopularStays({ properties }: PopularStaysProps) {
  const [filter, setFilter] = useState<"all" | "villas" | "apartments" | "unique_stays">("all");

  const filtered = filter === "all"
    ? properties
    : properties.filter((p) => p.category === filter);

  return (
    <section className="py-16 md:py-24 bg-white border-t border-[#EBEBEB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FF385C] mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Highest Rated
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-light text-[#222222] font-semibold">
              Popular Stays Around the <span className="font-semibold italic">World</span>
            </h2>
          </div>

          {/* QUICK CATEGORY SWITCHER */}
          <div className="flex items-center gap-1.5 p-1 bg-[#F7F7F7] rounded-2xl border border-[#EBEBEB] self-start md:self-auto overflow-x-auto">
            <button
              onClick={() => setFilter("all")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                filter === "all"
                  ? "bg-[#222222] text-white shadow-xs"
                  : "text-[#717171] hover:text-[#222222]"
              }`}
            >
              All Stays
            </button>
            <button
              onClick={() => setFilter("villas")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                filter === "villas"
                  ? "bg-[#222222] text-white shadow-xs"
                  : "text-[#717171] hover:text-[#222222]"
              }`}
            >
              Villas
            </button>
            <button
              onClick={() => setFilter("apartments")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                filter === "apartments"
                  ? "bg-[#222222] text-white shadow-xs"
                  : "text-[#717171] hover:text-[#222222]"
              }`}
            >
              Apartments
            </button>
            <button
              onClick={() => setFilter("unique_stays")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                filter === "unique_stays"
                  ? "bg-[#222222] text-white shadow-xs"
                  : "text-[#717171] hover:text-[#222222]"
              }`}
            >
              Unique
            </button>
          </div>
        </div>

        {/* PROPERTY CARDS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8">
          {filtered.slice(0, 8).map((property, idx) => (
            <PropertyCard key={property.id} property={property} priority={idx < 4} />
          ))}
        </div>

        {/* VIEW ALL CTA */}
        <div className="mt-14 text-center">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-[#222222] hover:bg-[#000000] text-white text-xs font-semibold shadow-md hover:shadow-lg hover:scale-102 transition-all duration-200"
          >
            <span>Discover all {properties.length}+ residences</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
