"use client";

import React, { useRef, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Sparkles,
  Building2,
  Home,
  Palmtree,
  Crown,
  Waves,
  Key,
  Hotel,
  Mountain,
  Gem,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { CATEGORIES_DATA } from "@/lib/mock-data";

const ICON_MAP: Record<string, React.ElementType> = {
  Sparkles,
  Building2,
  Home,
  Palmtree,
  Crown,
  Waves,
  Key,
  Hotel,
  Mountain,
  Gem,
};

interface CategoriesBarProps {
  activeCategory?: string;
  onSelectCategory?: (id: string) => void;
}

export function CategoriesBar({ activeCategory = "all", onSelectCategory }: CategoriesBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, []);

  const scroll = (direction: "left" | "right") => {
    if (!scrollContainerRef.current) return;
    const offset = direction === "left" ? -280 : 280;
    scrollContainerRef.current.scrollBy({ left: offset, behavior: "smooth" });
    setTimeout(checkScroll, 350);
  };

  const handleCategoryClick = (id: string) => {
    if (onSelectCategory) {
      onSelectCategory(id);
    } else {
      const params = new URLSearchParams(searchParams.toString());
      if (id === "all") {
        params.delete("category");
      } else {
        params.set("category", id);
      }
      router.push(`/explore?${params.toString()}`);
    }
  };

  return (
    <div className="w-full bg-white border-b border-[#ebebeb] sticky top-20 z-30 py-3">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Left Scroll Arrow */}
        {canScrollLeft && (
          <button
            onClick={() => scroll("left")}
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white border border-[#dddddd] shadow-airbnb flex items-center justify-center text-[#222222] hover:scale-105 transition-all hidden md:flex"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}

        {/* Scrollable Categories List */}
        <div
          ref={scrollContainerRef}
          onScroll={checkScroll}
          className="flex items-center gap-7 sm:gap-9 overflow-x-auto no-scrollbar scroll-smooth px-2"
        >
          {CATEGORIES_DATA.map((cat) => {
            const Icon = ICON_MAP[cat.icon] || Sparkles;
            const isSelected = activeCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => handleCategoryClick(cat.id)}
                className={`group flex flex-col items-center gap-2 pb-2 pt-1 border-b-2 transition-all shrink-0 cursor-pointer ${
                  isSelected
                    ? "border-[#222222] text-[#222222] opacity-100 font-semibold"
                    : "border-transparent text-[#717171] hover:text-[#222222] hover:border-[#dddddd] opacity-80 hover:opacity-100"
                }`}
              >
                <Icon
                  className={`w-6 h-6 transition-transform group-hover:scale-110 ${
                    isSelected ? "text-[#222222]" : "text-[#717171] group-hover:text-[#222222]"
                  }`}
                />
                <span className="text-[12px] whitespace-nowrap tracking-tight">{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Scroll Arrow */}
        {canScrollRight && (
          <button
            onClick={() => scroll("right")}
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white border border-[#dddddd] shadow-airbnb flex items-center justify-center text-[#222222] hover:scale-105 transition-all hidden md:flex"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
