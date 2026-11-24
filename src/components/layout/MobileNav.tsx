"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Heart, Luggage, User, Building } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export function MobileNav() {
  const pathname = usePathname();
  const { user, openAuthModal } = useAuth();

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#ebebeb] px-3 py-2 flex items-center justify-around shadow-airbnb-md">
      <Link
        href="/explore"
        className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-medium transition-colors ${
          pathname === "/" || pathname === "/explore"
            ? "text-[#FF385C]"
            : "text-[#717171] hover:text-[#222222]"
        }`}
      >
        <Search className="w-5 h-5" />
        <span>Explore</span>
      </Link>

      <Link
        href="/dashboard?tab=saved"
        className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-medium transition-colors ${
          pathname.includes("tab=saved")
            ? "text-[#FF385C]"
            : "text-[#717171] hover:text-[#222222]"
        }`}
      >
        <Heart className="w-5 h-5" />
        <span>Wishlists</span>
      </Link>

      <Link
        href="/dashboard?tab=trips"
        className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-medium transition-colors ${
          pathname.includes("/dashboard") && !pathname.includes("tab=saved")
            ? "text-[#FF385C]"
            : "text-[#717171] hover:text-[#222222]"
        }`}
      >
        <Luggage className="w-5 h-5" />
        <span>Trips</span>
      </Link>

      <Link
        href="/host"
        className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-medium transition-colors ${
          pathname.includes("/host")
            ? "text-[#FF385C]"
            : "text-[#717171] hover:text-[#222222]"
        }`}
      >
        <Building className="w-5 h-5" />
        <span>Hosting</span>
      </Link>

      {user ? (
        <Link
          href="/dashboard?tab=profile"
          className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-medium transition-colors ${
            pathname.includes("tab=profile")
              ? "text-[#FF385C]"
              : "text-[#717171] hover:text-[#222222]"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={user.avatar}
            alt={user.name}
            className="w-5 h-5 rounded-full object-cover border border-[#ebebeb]"
          />
          <span>Profile</span>
        </Link>
      ) : (
        <button
          onClick={() => openAuthModal("login")}
          className="flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-medium text-[#717171] hover:text-[#222222]"
        >
          <User className="w-5 h-5" />
          <span>Log in</span>
        </button>
      )}
    </div>
  );
}
