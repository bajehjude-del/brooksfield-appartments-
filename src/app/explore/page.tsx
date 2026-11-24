"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Property, SearchFilters } from "@/types";
import { PropertyCard } from "@/components/property/PropertyCard";
import { PropertyFilters } from "@/components/property/PropertyFilters";
import { PropertyMap } from "@/components/property/PropertyMap";
import { CategoriesBar } from "@/components/home/CategoriesBar";
import {
  SlidersHorizontal,
  Map as MapIcon,
  LayoutGrid,
  ChevronDown,
  Search,
  RotateCcw,
} from "lucide-react";

function ExploreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "split">("grid");
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);

  // Read current filters from URL params
  const locationParam = searchParams.get("location") || "";
  const categoryParam = searchParams.get("category") || "all";
  const guestsParam = searchParams.get("guests") ? Number(searchParams.get("guests")) : undefined;
  const bedroomsParam = searchParams.get("bedrooms") ? Number(searchParams.get("bedrooms")) : undefined;
  const bathroomsParam = searchParams.get("bathrooms") ? Number(searchParams.get("bathrooms")) : undefined;
  const minPriceParam = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined;
  const maxPriceParam = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined;
  const minRatingParam = searchParams.get("minRating") ? Number(searchParams.get("minRating")) : undefined;
  const sortByParam = (searchParams.get("sortBy") as SearchFilters["sortBy"]) || "recommended";
  const checkInParam = searchParams.get("checkIn") || undefined;
  const checkOutParam = searchParams.get("checkOut") || undefined;

  const currentFilters: SearchFilters = {
    location: locationParam,
    category: categoryParam as SearchFilters["category"],
    guests: guestsParam,
    bedrooms: bedroomsParam,
    bathrooms: bathroomsParam,
    minPrice: minPriceParam,
    maxPrice: maxPriceParam,
    minRating: minRatingParam,
    sortBy: sortByParam,
    checkIn: checkInParam,
    checkOut: checkOutParam,
  };

  // Fetch properties whenever query parameters change
  useEffect(() => {
    async function loadProperties() {
      setLoading(true);
      try {
        const query = searchParams.toString();
        const res = await fetch(`/api/properties${query ? `?${query}` : ""}`);
        const data = await res.json();
        if (data.success) {
          setProperties(data.data);
        }
      } catch (err) {
        console.error("Error loading properties:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProperties();
  }, [searchParams]);

  const updateFilters = (newFilters: SearchFilters) => {
    const params = new URLSearchParams();
    if (newFilters.location) params.set("location", newFilters.location);
    if (newFilters.category && newFilters.category !== "all") params.set("category", newFilters.category);
    if (newFilters.minPrice) params.set("minPrice", newFilters.minPrice.toString());
    if (newFilters.maxPrice) params.set("maxPrice", newFilters.maxPrice.toString());
    if (newFilters.guests) params.set("guests", newFilters.guests.toString());
    if (newFilters.bedrooms) params.set("bedrooms", newFilters.bedrooms.toString());
    if (newFilters.bathrooms) params.set("bathrooms", newFilters.bathrooms.toString());
    if (newFilters.minRating) params.set("minRating", newFilters.minRating.toString());
    if (newFilters.sortBy) params.set("sortBy", newFilters.sortBy);
    if (newFilters.checkIn) params.set("checkIn", newFilters.checkIn);
    if (newFilters.checkOut) params.set("checkOut", newFilters.checkOut);

    if (newFilters.amenities) {
      newFilters.amenities.forEach((a) => params.append("amenities", a));
    }

    router.push(`/explore?${params.toString()}`);
  };

  const handleSortChange = (newSort: SearchFilters["sortBy"]) => {
    updateFilters({ ...currentFilters, sortBy: newSort });
  };

  const clearAllFilters = () => {
    router.push("/explore");
  };

  const activeFiltersCount = [
    locationParam,
    categoryParam !== "all" ? categoryParam : null,
    guestsParam,
    bedroomsParam,
    minPriceParam,
    maxPriceParam,
    minRatingParam,
  ].filter(Boolean).length;

  return (
    <div className="pt-24 pb-16 min-h-screen bg-[#F7F7F7]">
      {/* CATEGORIES BAR */}
      <CategoriesBar
        activeCategory={categoryParam}
        onSelectCategory={(id) => {
          updateFilters({ ...currentFilters, category: id as SearchFilters["category"] });
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {/* DISCOVERY TOOLBAR */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#EBEBEB]">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#222222]">
              {locationParam ? `Residences in ${locationParam}` : "Discover All Residences"}
            </h1>
            <p className="text-xs text-[#717171] mt-0.5">
              {loading ? "Searching..." : `${properties.length} curated stays available`}
              {checkInParam && checkOutParam && ` • ${checkInParam} to ${checkOutParam}`}
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* FILTER BUTTON */}
            <button
              onClick={() => setIsFilterModalOpen(true)}
              className="px-4 py-2 rounded-xl border border-[#EBEBEB] bg-white hover:bg-[#F7F7F7] text-xs font-semibold text-[#222222] flex items-center gap-2 shadow-2xs transition-all hover:scale-102"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#FF385C]" />
              <span>Filters</span>
              {activeFiltersCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-[#222222] text-white text-[10px] flex items-center justify-center font-bold">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {/* SORT DROPDOWN */}
            <div className="relative">
              <select
                value={sortByParam}
                onChange={(e) => handleSortChange(e.target.value as SearchFilters["sortBy"])}
                className="appearance-none pl-3.5 pr-8 py-2 rounded-xl border border-[#EBEBEB] bg-white text-xs font-semibold text-[#222222] shadow-2xs focus:outline-none cursor-pointer"
              >
                <option value="recommended">Recommended</option>
                <option value="popular">Most Popular</option>
                <option value="rating">Highest Rated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#B0B0B0] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* VIEW MODE TOGGLE (GRID VS SPLIT MAP) */}
            <div className="hidden lg:flex items-center bg-white border border-[#EBEBEB] rounded-xl p-1 shadow-2xs">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-lg text-xs transition-colors ${
                  viewMode === "grid" ? "bg-[#222222] text-white" : "text-[#717171] hover:text-[#222222]"
                }`}
                title="Grid view"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode("split")}
                className={`p-1.5 rounded-lg text-xs transition-colors ${
                  viewMode === "split" ? "bg-[#222222] text-white" : "text-[#717171] hover:text-[#222222]"
                }`}
                title="Split map view"
              >
                <MapIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* CONTENT AREA: GRID OR SPLIT MAP */}
        <div className="mt-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse space-y-3">
                  <div className="aspect-4/3 bg-[#EBEBEB] rounded-2xl" />
                  <div className="h-4 bg-[#EBEBEB] rounded-md w-3/4" />
                  <div className="h-3 bg-[#EBEBEB] rounded-md w-1/2" />
                  <div className="h-4 bg-[#EBEBEB] rounded-md w-1/4" />
                </div>
              ))}
            </div>
          ) : properties.length === 0 ? (
            <div className="py-20 text-center max-w-md mx-auto">
              <div className="w-12 h-12 rounded-full bg-[#F7F7F7] text-[#717171] flex items-center justify-center mx-auto mb-4">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-[#222222] mb-1">No residences found</h3>
              <p className="text-xs text-[#717171] mb-6">
                Try widening your price range, clearing specific amenity filters, or choosing different dates.
              </p>
              <button
                onClick={clearAllFilters}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#222222] text-white text-xs font-semibold shadow-sm hover:bg-[#000000] transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset all filters
              </button>
            </div>
          ) : viewMode === "grid" ? (
            /* FULL GRID VIEW */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8">
              {properties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            /* SPLIT MAP VIEW */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 max-h-[82vh] overflow-y-auto pr-2 no-scrollbar">
                {properties.map((property) => (
                  <div
                    key={property.id}
                    onMouseEnter={() => setSelectedPropertyId(property.id)}
                    className={selectedPropertyId === property.id ? "ring-2 ring-[#FF385C] rounded-2xl" : ""}
                  >
                    <PropertyCard property={property} />
                  </div>
                ))}
              </div>

              <div className="lg:col-span-5 sticky top-24 h-[82vh] rounded-3xl overflow-hidden border border-[#EBEBEB]">
                <PropertyMap
                  properties={properties}
                  selectedPropertyId={selectedPropertyId}
                  onSelectProperty={(id) => setSelectedPropertyId(id)}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FILTER DRAWER / MODAL */}
      <PropertyFilters
        filters={currentFilters}
        onApplyFilters={updateFilters}
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        resultsCount={properties.length}
      />
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-32 text-center text-xs text-[#717171]">Loading residences...</div>}>
      <ExploreContent />
    </Suspense>
  );
}
