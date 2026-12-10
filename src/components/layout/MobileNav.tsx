"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, TrendingUp, PlayCircle, MessageCircle } from "lucide-react";

export function MobileNav() {
  const pathname = usePathname();
  const item = (active: boolean) => `flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-medium ${active ? "text-[#FF385C]" : "text-[#717171]"}`;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#ebebeb] px-2 py-2 flex items-center justify-around shadow-airbnb-md">
      <Link href="/" className={item(pathname === "/")}><Home className="w-5 h-5" /><span>Home</span></Link>
      <Link href="/markets" className={item(pathname.startsWith("/markets"))}><TrendingUp className="w-5 h-5" /><span>Markets</span></Link>
      <Link href="/videos" className={item(pathname.startsWith("/videos"))}><PlayCircle className="w-5 h-5" /><span>Videos</span></Link>
      <Link href="/contact" className={item(pathname.startsWith("/contact"))}><MessageCircle className="w-5 h-5" /><span>Contact</span></Link>
    </div>
  );
}
