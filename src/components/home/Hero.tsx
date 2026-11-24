"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin } from "lucide-react";

export function Hero() {
  const router = useRouter();

  // Search state
  const [location, setLocation] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);

  // Active section popup: "location" | "dates" | "guests" | null
  const [activeSection, setActiveSection] = useState<"location" | "dates" | "guests" | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const totalGuests = adults + children;

  const popularLocations = [
    { city: "Amalfi Coast", country: "Italy", desc: "Sun-drenched cliffside villas" },
    { city: "Paris", country: "France", desc: "Haussmannian designer penthouses" },
    { city: "Aspen", country: "United States", desc: "Alpine timber chalets & spas" },
    { city: "Kyoto", country: "Japan", desc: "Historic Meiji machiya townhouses" },
    { city: "Cape Town", country: "South Africa", desc: "Oceanfront cantilever estates" },
    { city: "Santorini", country: "Greece", desc: "Whitewashed caldera cave villas" },
    { city: "Lake Como", country: "Italy", desc: "Neoclassical lakeside palazzos" },
    { city: "Tulum", country: "Mexico", desc: "Biophilic beachfront jungle villas" },
  ];

  // Outside click handler to close active drawer
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setActiveSection(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location.trim()) params.set("location", location.trim());
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (totalGuests > 0) params.set("guests", totalGuests.toString());

    router.push(`/explore?${params.toString()}`);
  };

  return (
    <div className="pt-24 pb-8 md:pt-28 md:pb-12 bg-white border-b border-[#ebebeb]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* AIRBNB SIGNATURE ROUNDED SEARCH BAR */}
        <div className="max-w-4xl mx-auto" ref={containerRef}>
          <div className="relative">
            <form
              onSubmit={handleSearch}
              className={`bg-white rounded-full border transition-all duration-300 flex flex-col md:flex-row items-center divide-y md:divide-y-0 md:divide-x divide-[#ebebeb] ${
                activeSection !== null
                  ? "shadow-airbnb-lg border-[#dddddd] bg-[#f7f7f7]"
                  : "shadow-airbnb hover:shadow-airbnb-md border-[#dddddd]"
              }`}
            >
              {/* 1. WHERE: DESTINATION */}
              <div
                onClick={() => setActiveSection("location")}
                className={`flex-1 w-full px-7 py-3.5 rounded-full cursor-pointer transition-colors ${
                  activeSection === "location" ? "bg-white shadow-md ring-1 ring-[#dddddd]" : "hover:bg-[#f7f7f7]"
                }`}
              >
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-[#222222] tracking-wider">Where</span>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Search destinations"
                    className="text-xs font-normal text-[#222222] placeholder:text-[#717171] bg-transparent focus:outline-none truncate w-full cursor-pointer"
                  />
                </div>
              </div>

              {/* 2. CHECK-IN */}
              <div
                onClick={() => setActiveSection("dates")}
                className={`flex-1 w-full px-7 py-3.5 rounded-full cursor-pointer transition-colors ${
                  activeSection === "dates" ? "bg-white shadow-md ring-1 ring-[#dddddd]" : "hover:bg-[#f7f7f7]"
                }`}
              >
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-[#222222] tracking-wider">Check in</span>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="text-xs font-normal text-[#717171] bg-transparent focus:outline-none cursor-pointer"
                  />
                </div>
              </div>

              {/* 3. CHECK-OUT */}
              <div
                onClick={() => setActiveSection("dates")}
                className={`flex-1 w-full px-7 py-3.5 rounded-full cursor-pointer transition-colors ${
                  activeSection === "dates" ? "bg-white shadow-md ring-1 ring-[#dddddd]" : "hover:bg-[#f7f7f7]"
                }`}
              >
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-[#222222] tracking-wider">Check out</span>
                  <input
                    type="date"
                    value={checkOut}
                    min={checkIn}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="text-xs font-normal text-[#717171] bg-transparent focus:outline-none cursor-pointer"
                  />
                </div>
              </div>

              {/* 4. WHO: GUESTS */}
              <div
                onClick={() => setActiveSection("guests")}
                className={`flex-1 w-full pl-7 pr-3 py-2 rounded-full cursor-pointer transition-colors flex items-center justify-between ${
                  activeSection === "guests" ? "bg-white shadow-md ring-1 ring-[#dddddd]" : "hover:bg-[#f7f7f7]"
                }`}
              >
                <div className="flex flex-col truncate pr-2">
                  <span className="text-[11px] font-bold text-[#222222] tracking-wider">Who</span>
                  <span className="text-xs font-normal text-[#717171] truncate">
                    {totalGuests > 0
                      ? `${totalGuests} guest${totalGuests > 1 ? "s" : ""}${infants > 0 ? `, ${infants} infant` : ""}`
                      : "Add guests"}
                  </span>
                </div>

                {/* AIRBNB CORAL SEARCH BUTTON */}
                <button
                  type="submit"
                  className="bg-[#FF385C] hover:bg-[#E00B41] text-white p-3.5 rounded-full shadow-sm hover:shadow-md transition-all duration-200 shrink-0 flex items-center gap-2 group hover:scale-105 active:scale-95"
                  aria-label="Search stays"
                >
                  <Search className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-semibold pr-1.5 md:hidden">Search</span>
                </button>
              </div>
            </form>

            {/* LOCATION POPUP DRAWER */}
            {activeSection === "location" && (
              <div className="absolute top-full left-0 mt-3 w-full md:w-96 bg-white rounded-3xl shadow-airbnb-lg border border-[#ebebeb] p-5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="text-xs font-bold text-[#222222] uppercase tracking-wider mb-3">
                  Search by destination
                </div>
                <div className="space-y-1 max-h-80 overflow-y-auto no-scrollbar">
                  {popularLocations.map((item) => (
                    <button
                      key={item.city}
                      type="button"
                      onClick={() => {
                        setLocation(`${item.city}, ${item.country}`);
                        setActiveSection("dates");
                      }}
                      className="w-full text-left px-3.5 py-2.5 rounded-2xl hover:bg-[#f7f7f7] flex items-center justify-between transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#f7f7f7] group-hover:bg-white border border-[#ebebeb] flex items-center justify-center text-[#717171] group-hover:text-[#FF385C] transition-colors">
                          <MapPin className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#222222]">{item.city}, {item.country}</p>
                          <p className="text-[11px] text-[#717171]">{item.desc}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* GUESTS STEPPER POPUP DRAWER */}
            {activeSection === "guests" && (
              <div className="absolute top-full right-0 mt-3 w-full md:w-80 bg-white rounded-3xl shadow-airbnb-lg border border-[#ebebeb] p-5 z-50 animate-in fade-in slide-in-from-top-2 duration-150 space-y-4">
                {/* Adults */}
                <div className="flex items-center justify-between pb-3 border-b border-[#f0f0f0]">
                  <div>
                    <p className="text-xs font-bold text-[#222222]">Adults</p>
                    <p className="text-[11px] text-[#717171]">Ages 13 or above</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setAdults(Math.max(1, adults - 1))}
                      disabled={adults <= 1}
                      className="w-8 h-8 rounded-full border border-[#dddddd] flex items-center justify-center text-xs font-semibold text-[#717171] hover:border-[#222222] disabled:opacity-30 disabled:hover:border-[#dddddd] transition-colors"
                    >
                      -
                    </button>
                    <span className="text-xs font-semibold w-4 text-center text-[#222222]">{adults}</span>
                    <button
                      type="button"
                      onClick={() => setAdults(adults + 1)}
                      className="w-8 h-8 rounded-full border border-[#dddddd] flex items-center justify-center text-xs font-semibold text-[#717171] hover:border-[#222222] transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Children */}
                <div className="flex items-center justify-between pb-3 border-b border-[#f0f0f0]">
                  <div>
                    <p className="text-xs font-bold text-[#222222]">Children</p>
                    <p className="text-[11px] text-[#717171]">Ages 2–12</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setChildren(Math.max(0, children - 1))}
                      disabled={children <= 0}
                      className="w-8 h-8 rounded-full border border-[#dddddd] flex items-center justify-center text-xs font-semibold text-[#717171] hover:border-[#222222] disabled:opacity-30 disabled:hover:border-[#dddddd] transition-colors"
                    >
                      -
                    </button>
                    <span className="text-xs font-semibold w-4 text-center text-[#222222]">{children}</span>
                    <button
                      type="button"
                      onClick={() => setChildren(children + 1)}
                      className="w-8 h-8 rounded-full border border-[#dddddd] flex items-center justify-center text-xs font-semibold text-[#717171] hover:border-[#222222] transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Infants */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-[#222222]">Infants</p>
                    <p className="text-[11px] text-[#717171]">Under 2</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setInfants(Math.max(0, infants - 1))}
                      disabled={infants <= 0}
                      className="w-8 h-8 rounded-full border border-[#dddddd] flex items-center justify-center text-xs font-semibold text-[#717171] hover:border-[#222222] disabled:opacity-30 disabled:hover:border-[#dddddd] transition-colors"
                    >
                      -
                    </button>
                    <span className="text-xs font-semibold w-4 text-center text-[#222222]">{infants}</span>
                    <button
                      type="button"
                      onClick={() => setInfants(infants + 1)}
                      className="w-8 h-8 rounded-full border border-[#dddddd] flex items-center justify-center text-xs font-semibold text-[#717171] hover:border-[#222222] transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveSection(null)}
                  className="w-full mt-2 py-2 text-center text-xs font-semibold text-[#222222] underline hover:text-[#FF385C]"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
