import React from "react";
import Link from "next/link";
import { ArrowRight, TrendingDown, TrendingUp, BarChart3, Globe2 } from "lucide-react";
import { MarketQuote } from "@/types";

function formatValue(value: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);
}

const FALLBACK = [
  { symbol: "^GSPC", shortName: "S&P 500" },
  { symbol: "^IXIC", shortName: "NASDAQ" },
  { symbol: "^DJI", shortName: "Dow Jones" },
  { symbol: "^FTSE", shortName: "FTSE 100" },
];

export function MarketsTeaser({ quotes }: { quotes: MarketQuote[] }) {
  const items = quotes.length ? quotes.slice(0, 4) : [];
  return (
    <section className="bg-[#0B1220] py-16 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/70">
              <BarChart3 className="h-3 w-3" />
              Brooksfield Markets
            </div>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
              Market overview.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Explore major indices and stocks with chart snapshots on our markets page.
            </p>
            <Link
              href="/markets"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#0B1220] transition-colors hover:bg-slate-100"
            >
              Explore Markets
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid w-full max-w-xl grid-cols-1 gap-2 sm:grid-cols-2">
            {(items.length ? items : FALLBACK.map((f) => ({ ...f, value: 0, changePercent: 0 } as unknown as MarketQuote))).map((quote) => {
              const hasValue = quote.value > 0;
              const positive = quote.changePercent >= 0;
              return (
                <Link
                  key={quote.symbol}
                  href="/markets"
                  className="rounded-xl border border-white/10 bg-white/[0.04] p-3 transition-colors hover:bg-white/[0.07]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white/90">{quote.shortName}</span>
                    {hasValue ? (positive ? <TrendingUp className="h-3.5 w-3.5 text-emerald-400" /> : <TrendingDown className="h-3.5 w-3.5 text-rose-400" />) : <BarChart3 className="h-3.5 w-3.5 text-slate-400" />}
                  </div>
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold tabular-nums">{hasValue ? formatValue(quote.value) : "View chart"}</span>
                    <span className={`text-[11px] font-medium tabular-nums ${hasValue ? (positive ? "text-emerald-400" : "text-rose-400") : "text-slate-400"}`}>
                      {hasValue ? `${positive ? "+" : ""}${quote.changePercent.toFixed(2)}%` : "—"}
                    </span>
                  </div>
                </Link>
              );
            })}
            <p className="col-span-full flex items-center gap-1.5 text-[10px] text-slate-500">
              <Globe2 className="h-3 w-3" />
              Chart snapshots · not investment advice
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
