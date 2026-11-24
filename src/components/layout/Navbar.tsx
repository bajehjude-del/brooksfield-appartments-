"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  Search,
  Globe,
  Menu,
  Heart,
  Luggage,
  Shield,
  Building,
  LogOut,
  ChevronDown,
  Sparkles,
  User as UserIcon,
} from "lucide-react";

export function Navbar() {
  const { user, role, switchRole, logout, openAuthModal } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"stays" | "experiences">("stays");
  const menuRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  const isHome = pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
      if (roleRef.current && !roleRef.current.contains(event.target as Node)) {
        setIsRoleDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-[#ebebeb] transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* BRAND LOGO - Airbnb Style */}
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            {/* Coral Logo Icon */}
            <div className="w-9 h-9 rounded-full bg-[#FF385C] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform duration-200">
              <svg
                viewBox="0 0 32 32"
                xmlns="http://www.w3.org/2000/svg"
                className="w-5 h-5 fill-current"
              >
                <path d="M16 1c2.008 0 3.463.963 4.751 3.269l.533 1.025c1.954 3.83 6.114 12.54 7.1 14.836l.145.353c.667 1.591.91 2.472.96 3.197.107 1.597-.478 3.228-1.614 4.364-1.298 1.298-3.078 1.956-5.006 1.956-2.28 0-4.32-.977-5.869-2.782l-1-1.205-1 1.205c-1.549 1.805-3.589 2.782-5.869 2.782-1.928 0-3.708-.658-5.006-1.956-1.136-1.136-1.721-2.767-1.614-4.364.05-.725.293-1.606.96-3.197l.145-.353c.986-2.296 5.146-11.006 7.1-14.836l.533-1.025C12.537 1.963 13.992 1 16 1zm0 2c-1.298 0-2.324.646-3.328 2.482l-.467.902C10.279 10.16 6.155 18.805 5.19 21.054l-.133.324c-.58 1.385-.776 2.083-.814 2.648-.073 1.096.326 2.215 1.111 3 1.006 1.006 2.388 1.514 3.882 1.514 1.884 0 3.526-.889 4.764-2.505l2-2.61 2 2.61c1.238 1.616 2.88 2.505 4.764 2.505 1.494 0 2.876-.508 3.882-1.514.785-.785 1.184-1.904 1.111-3-.038-.565-.234-1.263-.814-2.648l-.133-.324c-.965-2.249-5.089-10.894-7.014-14.67l-.467-.902C18.324 3.646 17.298 3 16 3zm0 10c2.761 0 5 2.239 5 5 0 2.414-1.708 4.428-4 4.899V25a1 1 0 0 1-2 0v-2.101C12.708 22.428 11 20.414 11 18c0-2.761 2.239-5 5-5zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tight text-[#FF385C]">
                aura<span className="text-[#222222] font-semibold">stays</span>
              </span>
            </div>
          </Link>

          {/* CENTER NAVIGATION / SEARCH PILL */}
          <div className="hidden md:flex items-center justify-center flex-1 max-w-lg mx-6">
            {isScrolled || !isHome ? (
              /* COMPACT SEARCH PILL (Airbnb Scrolled Header State) */
              <Link
                href="/explore"
                className="flex items-center divide-x divide-[#ebebeb] bg-white border border-[#dddddd] rounded-full py-2 px-4 shadow-airbnb hover:shadow-airbnb-md transition-all duration-200 text-xs font-semibold text-[#222222]"
              >
                <span className="pr-2 text-[#222222] hover:text-[#FF385C]">Search accommodation</span>
                <span className="px-2 text-[#222222] hover:text-[#FF385C]">Any week</span>
                <span className="pl-2 pr-2 text-[#717171] font-normal flex items-center gap-2">
                  Add guests
                  <div className="w-7 h-7 rounded-full bg-[#FF385C] text-white flex items-center justify-center shrink-0">
                    <Search className="w-3.5 h-3.5" />
                  </div>
                </span>
              </Link>
            ) : (
              /* TOP TABS: STAYS vs EXPERIENCES */
              <div className="flex items-center gap-8 text-sm font-medium">
                <button
                  onClick={() => setActiveTab("stays")}
                  className={`relative py-2 transition-colors ${
                    activeTab === "stays"
                      ? "text-[#222222] font-semibold"
                      : "text-[#717171] hover:text-[#222222]"
                  }`}
                >
                  Stays
                  {activeTab === "stays" && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#222222] rounded-full" />
                  )}
                </button>
                <Link
                  href="/explore?category=unique_stays"
                  onClick={() => setActiveTab("experiences")}
                  className={`relative py-2 transition-colors ${
                    activeTab === "experiences"
                      ? "text-[#222222] font-semibold"
                      : "text-[#717171] hover:text-[#222222]"
                  }`}
                >
                  Experiences
                  {activeTab === "experiences" && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#222222] rounded-full" />
                  )}
                </Link>
                <Link
                  href="/explore"
                  className="relative py-2 text-sm font-medium text-[#717171] hover:text-[#222222] flex items-center gap-1.5 transition-colors"
                >
                  <Search className="w-4 h-4" />
                  Search accommodation
                </Link>
              </div>
            )}
          </div>

          {/* RIGHT CONTROLS */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* BECOME A HOST BUTTON */}
            <Link
              href="/host"
              className="text-xs sm:text-sm font-semibold text-[#222222] hover:bg-[#f7f7f7] px-3.5 py-2.5 rounded-full transition-colors hidden sm:block"
            >
              Become a host
            </Link>

            <button
              onClick={() => openAuthModal("login")}
              className="hidden md:block text-xs font-semibold text-[#222222] hover:bg-[#f7f7f7] px-3 py-2.5 rounded-full transition-colors"
            >
              Login
            </button>
            <button
              onClick={() => openAuthModal("signup")}
              className="hidden md:block text-xs font-semibold text-[#222222] border border-[#dddddd] hover:border-[#222222] px-3.5 py-2.5 rounded-full transition-colors"
            >
              Register
            </button>

            {/* DEMO ROLE SWITCHER PILL */}
            <div className="relative" ref={roleRef}>
              <button
                onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-[#dddddd] hover:bg-[#f7f7f7] transition-all text-[#222222]"
                title="Switch demo role (Guest, Host, Admin)"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#FF385C]" />
                <span className="capitalize font-semibold">{role} View</span>
                <ChevronDown className="w-3 h-3 text-[#717171]" />
              </button>

              {isRoleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-airbnb-lg border border-[#ebebeb] p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3 py-1.5 text-[10px] font-semibold text-[#717171] uppercase tracking-wider">
                    Interactive Persona Switcher
                  </div>
                  <button
                    onClick={() => {
                      switchRole("guest");
                      setIsRoleDropdownOpen(false);
                      router.push("/dashboard");
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                      role === "guest"
                        ? "bg-[#222222] text-white font-medium"
                        : "hover:bg-[#f7f7f7] text-[#222222]"
                    }`}
                  >
                    <span>Guest (Elena)</span>
                    {role === "guest" && <span className="text-[10px] text-[#FF385C]">Active</span>}
                  </button>
                  <button
                    onClick={() => {
                      switchRole("host");
                      setIsRoleDropdownOpen(false);
                      router.push("/host");
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                      role === "host"
                        ? "bg-[#222222] text-white font-medium"
                        : "hover:bg-[#f7f7f7] text-[#222222]"
                    }`}
                  >
                    <span>Host (Alexander)</span>
                    {role === "host" && <span className="text-[10px] text-[#FF385C]">Active</span>}
                  </button>
                  <button
                    onClick={() => {
                      switchRole("admin");
                      setIsRoleDropdownOpen(false);
                      router.push("/admin");
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                      role === "admin"
                        ? "bg-[#222222] text-white font-medium"
                        : "hover:bg-[#f7f7f7] text-[#222222]"
                    }`}
                  >
                    <span>Admin (Marcella)</span>
                    {role === "admin" && <span className="text-[10px] text-[#FF385C]">Active</span>}
                  </button>
                </div>
              )}
            </div>

            {/* GLOBE LANGUAGE / CURRENCY */}
            <button
              onClick={() => alert("Currency: USD ($) • Language: English (US)")}
              className="p-2.5 rounded-full hover:bg-[#f7f7f7] text-[#222222] transition-colors"
              aria-label="Language & currency"
            >
              <Globe className="w-4 h-4" />
            </button>

            {/* USER PROFILE MENU (AIRBNB ROUNDED PILL) */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-full border border-[#dddddd] hover:shadow-airbnb transition-all duration-200 bg-white"
                aria-label="Main navigation menu"
              >
                <Menu className="w-4 h-4 text-[#222222]" />
                {user ? (
                  <div className="w-7 h-7 rounded-full overflow-hidden bg-[#ebebeb] border border-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[#717171] text-white flex items-center justify-center">
                    <UserIcon className="w-4 h-4" />
                  </div>
                )}
              </button>

              {/* AIRBNB MENU DROPDOWN */}
              {isMenuOpen && (
                <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-airbnb-lg border border-[#ebebeb] py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  {user ? (
                    <>
                      <div className="px-4 py-2.5 border-b border-[#f0f0f0]">
                        <p className="text-xs text-[#717171]">Signed in as</p>
                        <p className="text-sm font-semibold text-[#222222] truncate">{user.name}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-[#f7f7f7] text-[#222222]">
                          {user.role} View
                        </span>
                      </div>

                      <div className="py-1">
                        <Link
                          href="/dashboard?tab=trips"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-[#222222] hover:bg-[#f7f7f7] transition-colors"
                        >
                          <Luggage className="w-4 h-4 text-[#717171]" />
                          My Trips
                        </Link>
                        <Link
                          href="/dashboard?tab=saved"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-[#222222] hover:bg-[#f7f7f7] transition-colors"
                        >
                          <Heart className="w-4 h-4 text-[#717171]" />
                          Wishlists
                        </Link>
                        <Link
                          href="/host"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-[#222222] hover:bg-[#f7f7f7] transition-colors"
                        >
                          <Building className="w-4 h-4 text-[#717171]" />
                          Manage Listings (Host)
                        </Link>
                        <Link
                          href="/admin"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-[#222222] hover:bg-[#f7f7f7] transition-colors"
                        >
                          <Shield className="w-4 h-4 text-[#717171]" />
                          Admin Console
                        </Link>
                      </div>

                      <div className="border-t border-[#f0f0f0] pt-1">
                        <Link
                          href="/dashboard?tab=profile"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 text-xs text-[#717171] hover:bg-[#f7f7f7] transition-colors"
                        >
                          <UserIcon className="w-4 h-4" />
                          Account Settings
                        </Link>
                        <button
                          onClick={() => {
                            logout();
                            setIsMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-3 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 transition-colors text-left font-medium"
                        >
                          <LogOut className="w-4 h-4" />
                          Log out
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="py-1">
                      <button
                        onClick={() => {
                          openAuthModal("login");
                          setIsMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#222222] hover:bg-[#f7f7f7] transition-colors"
                      >
                        Login
                      </button>
                      <button
                        onClick={() => {
                          openAuthModal("signup");
                          setIsMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-[#717171] hover:bg-[#f7f7f7] transition-colors"
                      >
                        Register
                      </button>
                      <div className="border-t border-[#f0f0f0] my-1" />
                      <button
                        onClick={() => {
                          switchRole("host");
                          setIsMenuOpen(false);
                          router.push("/host");
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-[#222222] hover:bg-[#f7f7f7] transition-colors font-medium"
                      >
                        Become a host
                      </button>
                      <Link
                        href="/explore"
                        onClick={() => setIsMenuOpen(false)}
                        className="block px-4 py-2 text-xs text-[#717171] hover:bg-[#f7f7f7] transition-colors"
                      >
                        Explore all stays
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
