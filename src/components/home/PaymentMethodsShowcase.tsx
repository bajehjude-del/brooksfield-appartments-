"use client";

import React from "react";
import { Landmark, Wallet, Bitcoin, MessageCircle } from "lucide-react";
import { useSiteSettings } from "@/lib/site-settings-context";
import { createWhatsAppChatUrl } from "@/lib/whatsapp";

const METHODS = [
  { key: "bank_transfer", name: "Bank Transfer", Icon: Landmark, note: "Direct bank transfer" },
  { key: "paypal", name: "PayPal", Icon: Wallet, note: "PayPal payments accepted" },
  { key: "crypto", name: "Cryptocurrency", Icon: Bitcoin, note: "Selected cryptocurrencies accepted" },
] as const;

export function PaymentMethodsShowcase() {
  const { settings } = useSiteSettings();
  const payments = settings?.payments;
  const enabled = METHODS.filter((m) => {
    if (!payments) return true;
    if (m.key === "bank_transfer") return payments.bankTransfer?.enabled !== false;
    if (m.key === "paypal") return payments.paypalEnabled !== false && (payments.methods?.includes("paypal") ?? true);
    if (m.key === "crypto") return (payments.cryptoOptions?.length ?? 0) > 0 || (payments.methods?.includes("crypto") ?? true);
    return true;
  });

  const wa = settings?.whatsapp;
  const waUrl = wa?.enabled ? createWhatsAppChatUrl(wa.number, "Hello, I would like to know more about your payment options.") : "";

  return (
    <section className="py-16 bg-white border-t border-[#EBEBEB]" id="payment-methods">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF385C] mb-2">Payment options</p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#222222] tracking-tight">Accepted payment methods</h2>
          <p className="mt-3 text-sm text-[#717171] leading-relaxed">
            We offer flexible payment options for our clients. Contact our team on WhatsApp for payment details, availability, and personalized assistance.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          {enabled.map(({ key, name, Icon, note }) => (
            <div key={key} className="rounded-2xl border border-[#EBEBEB] bg-[#FAFAFA] p-5 hover:shadow-sm transition-shadow">
              <div className="w-11 h-11 rounded-xl bg-white border border-[#EBEBEB] flex items-center justify-center text-[#222222] mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-[#222222]">{name}</h3>
              <p className="mt-1 text-[11px] text-[#717171] leading-relaxed">{note}</p>
            </div>
          ))}
        </div>

        <p className="mt-5 text-[11px] text-[#717171]">
          Payment details are shared directly by our team. No online checkout or payment processing is collected on this website.
        </p>

        {waUrl && (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-6 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Ask about payment options on WhatsApp
          </a>
        )}
      </div>
    </section>
  );
}
