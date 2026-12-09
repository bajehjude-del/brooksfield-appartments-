"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Building2, TrendingUp, PlayCircle, MessageCircle } from "lucide-react";
import { useSiteSettings } from "@/lib/site-settings-context";
import { createWhatsAppChatUrl, DEFAULT_SUPPORT_MESSAGE } from "@/lib/whatsapp";

export function MobileNav() {
  const pathname = usePathname();
  const { settings } = useSiteSettings();
  const wa = settings?.whatsapp;
  const waUrl = wa?.enabled ? createWhatsAppChatUrl(wa.number, wa.greeting || DEFAULT_SUPPORT_MESSAGE) : "";
  const item = (active: boolean) => `flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-medium ${active ? "text-[#FF385C]" : "text-[#717171]"}`;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#ebebeb] px-2 py-2 flex items-center justify-around shadow-airbnb-md">
      <Link href="/" className={item(pathname === "/")}><Home className="w-5 h-5" /><span>Home</span></Link>
      <Link href="/explore" className={item(pathname.startsWith("/explore") || pathname.startsWith("/properties"))}><Building2 className="w-5 h-5" /><span>Properties</span></Link>
      <Link href="/markets" className={item(pathname.startsWith("/markets"))}><TrendingUp className="w-5 h-5" /><span>Markets</span></Link>
      <Link href="/videos" className={item(pathname.startsWith("/videos"))}><PlayCircle className="w-5 h-5" /><span>Videos</span></Link>
      {waUrl ? (
        <a href={waUrl} target="_blank" rel="noopener noreferrer" className={item(false)}><MessageCircle className="w-5 h-5" /><span>WhatsApp</span></a>
      ) : (
        <Link href="/contact" className={item(pathname.startsWith("/contact"))}><MessageCircle className="w-5 h-5" /><span>Contact</span></Link>
      )}
    </div>
  );
}
