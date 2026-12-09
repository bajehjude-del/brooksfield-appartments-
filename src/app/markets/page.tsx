import React from "react";
import type { Metadata } from "next";
import { getMarketSnapshot, MARKET_INDEX_DEFINITIONS } from "@/lib/markets";
import { MarketChartPanel } from "@/components/markets/MarketChartPanel";
import type { MarketQuote } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Markets | Brooksfield Apartments",
  description: "Market overview with index chart snapshots.",
};

function fallbackQuotes(): MarketQuote[] {
  const now = new Date().toISOString();
  return Object.values(MARKET_INDEX_DEFINITIONS).map((d) => ({
    ...d,
    value: 0,
    change: 0,
    changePercent: 0,
    previousClose: 0,
    open: 0,
    dayHigh: 0,
    dayLow: 0,
    currency: "",
    sparkline: [],
    marketState: "unknown",
    asOf: now,
    fetchedAt: now,
    source: "Market snapshot",
    delayed: true,
  }));
}

export default async function MarketsPage() {
  const snapshot = await getMarketSnapshot().catch(() => null);
  const quotes = snapshot?.quotes?.length ? snapshot.quotes : fallbackQuotes();

  return (
    <div className="min-h-screen bg-[#F7F7F7] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF385C] mb-2">Markets</p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#222222] tracking-tight">Market overview</h1>
          <p className="mt-3 text-sm text-[#717171] leading-relaxed">
            Major indices and stocks. Charts shown are snapshots for reference.
          </p>
        </div>

        <MarketChartPanel quotes={quotes} />

        <p className="mt-8 text-[11px] text-[#999]">
          Chart snapshots for reference only.
        </p>
      </div>
    </div>
  );
}
