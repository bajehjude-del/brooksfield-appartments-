import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function IntroSection() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF385C] mb-3">Luxury redefined</p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#222222] tracking-tight leading-tight">
              Modern elegance, thoughtfully presented.
            </h2>
          </div>
          <div className="lg:col-span-7">
            <p className="text-base text-[#717171] leading-relaxed max-w-2xl">
              Brooksfield brings together premium property showcases and a clear view of global financial markets. Every listing is presented with care — quality visuals, essential details, and a direct line to our team when you’re ready to take the next step.
            </p>
            <div className="mt-6 flex flex-wrap gap-6">
              <Link href="/explore" className="inline-flex items-center gap-2 text-sm font-semibold text-[#222222] hover:text-[#FF385C] transition-colors">
                Discover properties <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/about" className="inline-flex items-center gap-2 text-sm font-semibold text-[#222222] hover:text-[#FF385C] transition-colors">
                About Brooksfield <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { img: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80", label: "Curated residences", sub: "Spaces selected for comfort and character" },
            { img: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80", label: "Personal guidance", sub: "Direct WhatsApp support from enquiry to next steps" },
            { img: "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80", label: "Market awareness", sub: "Global financial market information, clearly sourced" },
          ].map((c) => (
            <div key={c.label} className="group relative rounded-3xl overflow-hidden min-h-[280px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.img} alt={c.label} className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
              <div className="absolute bottom-0 left-0 p-6">
                <p className="text-white font-semibold text-lg">{c.label}</p>
                <p className="text-white/80 text-xs mt-1">{c.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
