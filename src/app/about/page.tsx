import type { Metadata } from "next";
import Link from "next/link";
import { Building2, TrendingUp, ShieldCheck, MessageCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us | Brooksfield Apartments",
  description: "Learn about Brooksfield Apartments — premium property showcases and financial market interests.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF385C] mb-2">About Brooksfield</p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#222222] tracking-tight">A premium property & markets brand.</h1>
          <p className="mt-5 text-base text-[#717171] leading-relaxed">
            Brooksfield showcases exceptional properties and provides a window into the financial markets we follow. We focus on quality presentation, transparent information, and direct personal communication with every client.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-[#EBEBEB] bg-[#FAFAFA] p-8">
            <div className="w-11 h-11 rounded-xl bg-white border border-[#EBEBEB] flex items-center justify-center mb-5"><Building2 className="w-5 h-5 text-[#222222]" /></div>
            <h2 className="text-lg font-semibold text-[#222222]">Real estate</h2>
            <p className="mt-2 text-sm text-[#717171] leading-relaxed">We present a curated selection of residences with clear details, quality photography, and original video walkthroughs. For availability, pricing, and arrangements, our team assists you directly on WhatsApp.</p>
          </div>
          <div className="rounded-3xl border border-[#EBEBEB] bg-[#FAFAFA] p-8">
            <div className="w-11 h-11 rounded-xl bg-white border border-[#EBEBEB] flex items-center justify-center mb-5"><TrendingUp className="w-5 h-5 text-[#222222]" /></div>
            <h2 className="text-lg font-semibold text-[#222222]">Financial markets</h2>
            <p className="mt-2 text-sm text-[#717171] leading-relaxed">Brooksfield follows global stock markets and financial developments. Our Markets page provides market information and insights for visitors. We do not provide investment advice or brokerage services.</p>
          </div>
          <div className="rounded-3xl border border-[#EBEBEB] bg-[#FAFAFA] p-8">
            <div className="w-11 h-11 rounded-xl bg-white border border-[#EBEBEB] flex items-center justify-center mb-5"><ShieldCheck className="w-5 h-5 text-[#222222]" /></div>
            <h2 className="text-lg font-semibold text-[#222222]">Our values</h2>
            <p className="mt-2 text-sm text-[#717171] leading-relaxed">Clarity, professionalism, and responsive service. We present our offerings honestly and make it easy to reach a real person when you need answers.</p>
          </div>
          <div className="rounded-3xl border border-[#EBEBEB] bg-[#FAFAFA] p-8">
            <div className="w-11 h-11 rounded-xl bg-white border border-[#EBEBEB] flex items-center justify-center mb-5"><MessageCircle className="w-5 h-5 text-[#222222]" /></div>
            <h2 className="text-lg font-semibold text-[#222222]">Direct communication</h2>
            <p className="mt-2 text-sm text-[#717171] leading-relaxed">WhatsApp is our primary channel. Browse freely, then message us for property enquiries, payment details, or any other question.</p>
            <Link href="/contact" className="inline-flex mt-4 text-sm font-semibold text-[#FF385C] hover:underline">Contact us →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
