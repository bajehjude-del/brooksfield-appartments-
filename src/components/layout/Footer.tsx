"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Globe, ArrowRight, CheckCircle2 } from "lucide-react";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer className="bg-[#F7F7F7] text-[#222222] pt-16 pb-10 border-t border-[#EBEBEB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14 border-b border-[#DDDDDD]">
          <div className="lg:col-span-5">
            <Link href="/" className="flex items-center gap-2.5 mb-5 group">
              <div className="w-10 h-10 rounded-full bg-[#FF385C] flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105">
                <svg viewBox="0 0 32 32" className="w-5 h-5 fill-current">
                  <path d="M16 1c2.008 0 3.463.963 4.751 3.269l.533 1.025c1.954 3.83 6.114 12.54 7.1 14.836l.145.353c.667 1.591.91 2.472.96 3.197.107 1.597-.478 3.228-1.614 4.364-1.298 1.298-3.078 1.956-5.006 1.956-2.28 0-4.32-.977-5.869-2.782l-1-1.205-1 1.205c-1.549 1.805-3.589 2.782-5.869 2.782-1.928 0-3.708-.658-5.006-1.956-1.136-1.136-1.721-2.767-1.614-4.364.05-.725.293-1.606.96-3.197l.145-.353c.986-2.296 5.146-11.006 7.1-14.836l.533-1.025C12.537 1.963 13.992 1 16 1zm0 10c2.761 0 5 2.239 5 5 0 2.414-1.708 4.428-4 4.899V25a1 1 0 0 1-2 0v-2.101C12.708 22.428 11 20.414 11 18c0-2.761 2.239-5 5-5z" />
                </svg>
              </div>
              <span className="text-xl font-bold tracking-tight">
                aura<span className="font-medium">stays</span>
              </span>
            </Link>
            <p className="text-sm text-[#717171] max-w-sm leading-relaxed mb-6">
              Curated homes, thoughtful design, and seamless stays in the world&apos;s most inspiring destinations.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#717171]">
              <span className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#FF385C]" />
                Global portfolio
              </span>
              <span>•</span>
              <span>USD ($)</span>
              <span>•</span>
              <span>Verified stays</span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EBEBEB] shadow-sm">
              <h3 className="text-lg font-semibold mb-2">Discover exceptional stays</h3>
              <p className="text-xs text-[#717171] mb-5 leading-relaxed">
                Get first access to new residences, destination guides, and private collection releases.
              </p>
              {subscribed ? (
                <div className="flex items-center gap-2 text-xs text-[#FF385C] bg-[#FFF1F3] py-3 px-4 rounded-xl border border-[#FFD9DF]">
                  <CheckCircle2 className="w-4 h-4" />
                  Thanks for subscribing. Your next curated collection is on its way.
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                    className="flex-1 bg-white border border-[#DDDDDD] text-[#222222] text-xs px-4 py-3 rounded-xl focus:outline-none focus:border-[#FF385C] transition-colors"
                  />
                  <button
                    type="submit"
                    className="bg-[#FF385C] hover:bg-[#E00B41] text-white font-semibold text-xs px-6 py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
                  >
                    Subscribe
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-12 border-b border-[#DDDDDD] text-xs">
          {[
            {
              title: "Explore stays",
              links: [
                ["Cliffside villas", "/explore?category=villas"],
                ["Architectural lofts", "/explore?category=apartments"],
                ["Alpine chalets", "/explore?category=holiday_homes"],
                ["Beachfront homes", "/explore?category=beachfront"],
                ["Heritage stays", "/explore?category=unique_stays"],
              ],
            },
            {
              title: "Destinations",
              links: [
                ["Kyoto, Japan", "/explore?location=Kyoto"],
                ["Amalfi Coast, Italy", "/explore?location=Amalfi"],
                ["Paris, France", "/explore?location=Paris"],
                ["Aspen, Colorado", "/explore?location=Aspen"],
                ["Cape Town, South Africa", "/explore?location=Cape+Town"],
              ],
            },
            {
              title: "Hosting",
              links: [
                ["Host dashboard", "/host"],
                ["Add a residence", "/host?action=new"],
                ["Guest dashboard", "/dashboard"],
                ["Admin console", "/admin"],
                ["Explore all stays", "/explore"],
              ],
            },
            {
              title: "Company",
              links: [
                ["About Aura", "/"],
                ["Verified stays", "/explore"],
                ["Guest support", "/dashboard"],
                ["Privacy", "/"],
                ["Terms", "/"],
              ],
            },
          ].map((group) => (
            <div key={group.title}>
              <h4 className="font-semibold uppercase tracking-wider mb-4 text-[11px]">
                {group.title}
              </h4>
              <ul className="space-y-2.5 text-[#717171]">
                {group.links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="hover:text-[#FF385C] transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#717171] gap-4">
          <p>© {new Date().getFullYear()} Aura Stays. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Security</span>
            <span>Sitemap</span>
            <span>Secure payments</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
