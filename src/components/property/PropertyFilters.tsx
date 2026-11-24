"use client";

import React, { useState } from "react";
import { SearchFilters, PropertyCategory } from "@/types";
import { AMENITIES_LIST } from "@/lib/mock-data";
import { SlidersHorizontal, X, RotateCcw, Check, Star } from "lucide-react";

interface PropertyFiltersProps {
  filters: SearchFilters;
  onApplyFilters: (filters: SearchFilters) => void;
  isOpen: boolean;
  onClose: () => void;
  resultsCount: number;
}

export function PropertyFilters({
  filters,
  onApplyFilters,
  isOpen,
  onClose,
  resultsCount,
}: PropertyFiltersProps) {
  const [minPrice, setMinPrice] = useState<number>(filters.minPrice || 0);
  const [maxPrice, setMaxPrice] = useState<number>(filters.maxPrice || 2000);
  const [guests, setGuests] = useState<number>(filters.guests || 0);
  const [bedrooms, setBedrooms] = useState<number>(filters.bedrooms || 0);
  const [bathrooms, setBathrooms] = useState<number>(filters.bathrooms || 0);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(filters.amenities || []);
  const [minRating, setMinRating] = useState<number>(filters.minRating || 0);
  const [category, setCategory] = useState<string>(filters.category || "all");

  if (!isOpen) return null;

  const toggleAmenity = (id: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  const handleReset = () => {
    setMinPrice(0);
    setMaxPrice(2000);
    setGuests(0);
    setBedrooms(0);
    setBathrooms(0);
    setSelectedAmenities([]);
    setMinRating(0);
    setCategory("all");
  };

  const handleApply = () => {
    onApplyFilters({
      ...filters,
      minPrice: minPrice > 0 ? minPrice : undefined,
      maxPrice: maxPrice < 2000 ? maxPrice : undefined,
      guests: guests > 0 ? guests : undefined,
      bedrooms: bedrooms > 0 ? bedrooms : undefined,
      bathrooms: bathrooms > 0 ? bathrooms : undefined,
      amenities: selectedAmenities.length > 0 ? selectedAmenities : undefined,
      minRating: minRating > 0 ? minRating : undefined,
      category: category !== "all" ? (category as PropertyCategory) : undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-[#EBEBEB] flex flex-col overflow-hidden">
        {/* HEADER */}
        <div className="px-6 py-4 border-b border-[#EBEBEB] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#FF385C]" />
            <h2 className="text-base font-semibold text-[#222222]">Filters</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#717171] hover:text-[#222222] hover:bg-[#F7F7F7] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* PRICE RANGE */}
          <div>
            <h3 className="text-sm font-semibold text-[#222222] mb-1">Price Range (per night)</h3>
            <p className="text-xs text-[#717171] mb-4">Nightly rates including estimated fees</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-medium text-[#717171] block mb-1">Minimum</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#B0B0B0]">$</span>
                  <input
                    type="number"
                    value={minPrice}
                    onChange={(e) => setMinPrice(Number(e.target.value))}
                    min={0}
                    step={25}
                    className="w-full pl-7 pr-3 py-2 text-xs rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222]"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#717171] block mb-1">Maximum</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#B0B0B0]">$</span>
                  <input
                    type="number"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    max={5000}
                    step={50}
                    className="w-full pl-7 pr-3 py-2 text-xs rounded-xl border border-[#EBEBEB] focus:outline-none focus:border-[#222222]"
                  />
                </div>
              </div>
            </div>
          </div>

          <hr className="border-[#F7F7F7]" />

          {/* ROOMS & BEDS */}
          <div>
            <h3 className="text-sm font-semibold text-[#222222] mb-4">Rooms and Beds</h3>
            <div className="space-y-4">
              {/* BEDROOMS */}
              <div>
                <span className="text-xs font-medium text-[#222222] block mb-2">Bedrooms</span>
                <div className="flex items-center gap-2 overflow-x-auto">
                  {[0, 1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setBedrooms(num)}
                      className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all shrink-0 ${
                        bedrooms === num
                          ? "bg-[#222222] text-white border-[#222222]"
                          : "border-[#EBEBEB] text-[#717171] hover:border-[#222222]"
                      }`}
                    >
                      {num === 0 ? "Any" : `${num}+`}
                    </button>
                  ))}
                </div>
              </div>

              {/* BATHROOMS */}
              <div>
                <span className="text-xs font-medium text-[#222222] block mb-2">Bathrooms</span>
                <div className="flex items-center gap-2 overflow-x-auto">
                  {[0, 1, 2, 3, 4].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setBathrooms(num)}
                      className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all shrink-0 ${
                        bathrooms === num
                          ? "bg-[#222222] text-white border-[#222222]"
                          : "border-[#EBEBEB] text-[#717171] hover:border-[#222222]"
                      }`}
                    >
                      {num === 0 ? "Any" : `${num}+`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <hr className="border-[#F7F7F7]" />

          {/* RATING */}
          <div>
            <h3 className="text-sm font-semibold text-[#222222] mb-3">Minimum Guest Rating</h3>
            <div className="flex items-center gap-2">
              {[0, 4.5, 4.8, 4.9].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => setMinRating(rating)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium border transition-all ${
                    minRating === rating
                      ? "bg-[#222222] text-white border-[#222222]"
                      : "border-[#EBEBEB] text-[#717171] hover:border-[#222222]"
                  }`}
                >
                  {rating === 0 ? (
                    "Any Rating"
                  ) : (
                    <>
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{rating}+</span>
                    </>
                  )}
                </button>
              ))}
            </div>
          </div>

          <hr className="border-[#F7F7F7]" />

          {/* AMENITIES */}
          <div>
            <h3 className="text-sm font-semibold text-[#222222] mb-3">Property Amenities</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {AMENITIES_LIST.map((amenity) => {
                const checked = selectedAmenities.includes(amenity.id);
                return (
                  <button
                    key={amenity.id}
                    type="button"
                    onClick={() => toggleAmenity(amenity.id)}
                    className={`flex items-center justify-between p-3 rounded-2xl border text-left text-xs transition-all ${
                      checked
                        ? "border-[#222222] bg-[#F7F7F7] font-semibold text-[#222222]"
                        : "border-[#EBEBEB] text-[#717171] hover:bg-[#F7F7F7]"
                    }`}
                  >
                    <span>{amenity.label}</span>
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                        checked ? "bg-[#222222] border-[#222222] text-white" : "border-[#d4cfc5]"
                      }`}
                    >
                      {checked && <Check className="w-3 h-3" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="px-6 py-4 border-t border-[#EBEBEB] bg-[#F7F7F7] flex items-center justify-between">
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#717171] hover:text-[#222222] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset all
          </button>
          <button
            onClick={handleApply}
            className="px-6 py-2.5 rounded-xl bg-[#222222] hover:bg-[#000000] text-white text-xs font-semibold shadow-sm transition-all"
          >
            Show {resultsCount} {resultsCount === 1 ? "residence" : "residences"}
          </button>
        </div>
      </div>
    </div>
  );
}
