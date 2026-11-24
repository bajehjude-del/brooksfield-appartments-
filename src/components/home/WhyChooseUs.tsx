"use client";

import React from "react";
import { ShieldCheck, Lock, Receipt, Headphones, CalendarCheck2, Sparkles } from "lucide-react";

export function WhyChooseUs() {
  const features = [
    {
      icon: ShieldCheck,
      title: "Verified Properties",
      description: "Every residence in our portfolio undergoes rigorous in-person 100-point physical inspection for architectural integrity, cleanliness, and sound acoustics.",
    },
    {
      icon: Lock,
      title: "Secure Bookings",
      description: "State-of-the-art payment tokenization powered by Paystack. Double-booking prevention logic guarantees your reserved dates are exclusively held.",
    },
    {
      icon: Receipt,
      title: "Transparent Pricing",
      description: "Zero hidden resort fees or checkout surprises. Every cleaning, service fee, and local occupancy tax is rendered clearly before you commit.",
    },
    {
      icon: Headphones,
      title: "24/7 Dedicated Concierge",
      description: "Direct priority line to our private guest services team for private chef coordination, airport chauffeuring, luggage handling, and local arrangements.",
    },
    {
      icon: CalendarCheck2,
      title: "Flexible Accommodation",
      description: "Enjoy flexible booking terms with generous cancellation windows and effortless date changes directly from your guest dashboard.",
    },
  ];

  return (
    <section className="py-20 md:py-28 bg-[#F7F7F7] border-t border-[#EBEBEB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-16">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FF385C] mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            The Aura Standard
          </div>
          <h2 className="text-3xl sm:text-4xl font-light text-[#222222] font-semibold leading-tight">
            Why discerning guests <br />
            <span className="font-semibold italic">choose Aura Residences</span>
          </h2>
          <p className="text-sm text-[#717171] mt-3 leading-relaxed">
            We reject the generic mass-market rental model. Our platform is engineered around precision curation, architectural excellence, and unwavering guest trust.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="bg-white rounded-3xl p-8 border border-[#EBEBEB] shadow-2xs hover:shadow-lg hover:border-[#222222]/20 transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#F7F7F7] border border-[#EBEBEB] text-[#222222] flex items-center justify-center mb-6 group-hover:bg-[#222222] group-hover:text-[#FF385C] transition-colors">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-semibold text-[#222222] mb-2">
                  {feat.title}
                </h3>
                <p className="text-xs text-[#717171] leading-relaxed">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
