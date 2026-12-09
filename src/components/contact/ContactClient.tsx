"use client";

import React from "react";
import { MessageCircle, Phone, Mail, MapPin, Clock } from "lucide-react";
import { useSiteSettings } from "@/lib/site-settings-context";
import { createWhatsAppChatUrl, DEFAULT_SUPPORT_MESSAGE } from "@/lib/whatsapp";

export function ContactClient() {
  const { settings } = useSiteSettings();
  const wa = settings?.whatsapp;
  const waUrl = wa?.enabled ? createWhatsAppChatUrl(wa.number, wa.greeting || DEFAULT_SUPPORT_MESSAGE) : "";
  const display = wa?.displayNumber || (wa?.number ? `+${wa.number}` : "");

  return (
    <div className="min-h-screen bg-[#F7F7F7] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF385C] mb-2">Contact</p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#222222] tracking-tight">Get in touch</h1>
          <p className="mt-3 text-sm text-[#717171] leading-relaxed">
            Have a question about a property, pricing, or our services? WhatsApp is the fastest way to reach us.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-3xl border border-[#EBEBEB] p-8">
            <h2 className="text-lg font-semibold text-[#222222] mb-6">Contact details</h2>
            <div className="space-y-5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#F0FDF4] text-[#25D366] flex items-center justify-center shrink-0"><MessageCircle className="w-5 h-5" /></div>
                <div>
                  <p className="text-xs font-semibold text-[#222222]">WhatsApp (preferred)</p>
                  <p className="text-sm text-[#717171] mt-0.5">{display || "Configured in admin settings"}</p>
                  {waUrl && <a href={waUrl} target="_blank" rel="noopener noreferrer" className="inline-flex mt-2 text-xs font-semibold text-[#25D366] hover:underline">Start a chat →</a>}
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#F7F7F7] text-[#222222] flex items-center justify-center shrink-0"><Phone className="w-5 h-5" /></div>
                <div>
                  <p className="text-xs font-semibold text-[#222222]">Phone</p>
                  <p className="text-sm text-[#717171] mt-0.5">{display || "Available via WhatsApp"}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#F7F7F7] text-[#222222] flex items-center justify-center shrink-0"><Mail className="w-5 h-5" /></div>
                <div>
                  <p className="text-xs font-semibold text-[#222222]">Email</p>
                  <p className="text-sm text-[#717171] mt-0.5">Contact us on WhatsApp for the best response time.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#F7F7F7] text-[#222222] flex items-center justify-center shrink-0"><Clock className="w-5 h-5" /></div>
                <div>
                  <p className="text-xs font-semibold text-[#222222]">Availability</p>
                  <p className="text-sm text-[#717171] mt-0.5">We respond to WhatsApp messages as quickly as possible.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#F7F7F7] text-[#222222] flex items-center justify-center shrink-0"><MapPin className="w-5 h-5" /></div>
                <div>
                  <p className="text-xs font-semibold text-[#222222]">Service</p>
                  <p className="text-sm text-[#717171] mt-0.5">International property enquiries & market information.</p>
                </div>
              </div>
            </div>

            {waUrl && (
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="mt-8 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white px-5 py-3.5 text-sm font-semibold transition-colors">
                <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
              </a>
            )}
          </div>

          <div className="rounded-3xl overflow-hidden border border-[#EBEBEB] bg-[#222222] text-white p-8 sm:p-10 flex flex-col justify-end min-h-[360px] relative">
            <img src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80" alt="Luxury property" className="absolute inset-0 w-full h-full object-cover opacity-40" />
            <div className="relative">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70 mb-2">Brooksfield Apartments</p>
              <h2 className="text-2xl sm:text-3xl font-semibold leading-tight">Let’s find the right property for you.</h2>
              <p className="mt-3 text-sm text-white/80 leading-relaxed max-w-md">Browse our collection, then message us on WhatsApp with the property name. We’ll help with availability, pricing, and next steps.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
