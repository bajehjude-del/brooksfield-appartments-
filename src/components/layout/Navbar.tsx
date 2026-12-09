"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Phone } from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { useSiteSettings } from "@/lib/site-settings-context";
import { createWhatsAppChatUrl, DEFAULT_SUPPORT_MESSAGE } from "@/lib/whatsapp";

const NAV = [
  { label: "Home", href: "/" },
  { label: "Markets", href: "/markets" },
  { label: "Videos", href: "/videos" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { settings } = useSiteSettings();
  const wa = settings?.whatsapp;
  const waUrl = wa?.enabled ? createWhatsAppChatUrl(wa.number, wa.greeting || DEFAULT_SUPPORT_MESSAGE) : "";
  const isHome = pathname === "/";
  const solid = scrolled || !isHome;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${solid ? "bg-white/96 backdrop-blur-md border-b border-[#ebebeb] shadow-sm" : "bg-transparent"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${solid ? "bg-[#FF385C] text-white" : "bg-white text-[#FF385C]"}`}>
              <svg viewBox="0 0 32 32" className="w-5 h-5 fill-current" aria-hidden="true">
                <path d="M16 1c2.008 0 3.463.963 4.751 3.269l.533 1.025c1.954 3.83 6.114 12.54 7.1 14.836l.145.353c.667 1.591.91 2.472.96 3.197.107 1.597-.478 3.228-1.614 4.364-1.298 1.298-3.078 1.956-5.006 1.956-2.28 0-4.32-.977-5.869-2.782l-1-1.205-1 1.205c-1.549 1.805-3.589 2.782-5.869 2.782-1.928 0-3.708-.658-5.006-1.956-1.136-1.136-1.721-2.767-1.614-4.364.05-.725.293-1.606.96-3.197l.145-.353c.986-2.296 5.146-11.006 7.1-14.836l.533-1.025C12.537 1.963 13.992 1 16 1z" />
              </svg>
            </div>
            <span className={`text-xl font-bold tracking-tight ${solid ? "text-[#222222]" : "text-white"}`}>
              brooksfield<span className={solid ? "text-[#FF385C]" : "text-white/90"}> apartments</span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-7">
            {NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link key={item.href} href={item.href} className={`relative text-[13px] font-medium tracking-wide transition-colors ${solid ? (active ? "text-[#222222]" : "text-[#717171] hover:text-[#222222]") : (active ? "text-white" : "text-white/80 hover:text-white")}`}>
                  {item.label}
                  {active && <span className={`absolute -bottom-1 left-0 right-0 h-0.5 rounded-full ${solid ? "bg-[#FF385C]" : "bg-white"}`} />}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle className={solid ? "" : "!bg-white/10 !border-white/30 !text-white hover:!bg-white/20"} />
            {waUrl ? (
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white px-5 py-2.5 text-xs font-semibold transition-all shadow-sm">
                <Phone className="w-3.5 h-3.5" />
                WhatsApp
              </a>
            ) : (
              <span className={`hidden sm:inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold border ${solid ? "border-[#EBEBEB] text-[#717171]" : "border-white/30 text-white/80"}`}>WhatsApp</span>
            )}
            <button onClick={() => setOpen((v) => !v)} className={`lg:hidden p-2.5 rounded-full border transition-colors ${solid ? "border-[#dddddd] text-[#222222] bg-white" : "border-white/30 text-white bg-white/10 backdrop-blur-sm"}`} aria-label="Menu">
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="lg:hidden bg-white border-t border-[#EBEBEB] shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-3">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={`block py-3 text-sm font-medium border-b border-[#F3F3F3] last:border-b-0 ${isActive(item.href) ? "text-[#FF385C]" : "text-[#222222]"}`}>
                {item.label}
              </Link>
            ))}
            {waUrl && <a href={waUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#25D366] text-white px-4 py-3 text-sm font-semibold">Chat on WhatsApp</a>}
          </div>
        </div>
      )}
    </header>
  );
}
