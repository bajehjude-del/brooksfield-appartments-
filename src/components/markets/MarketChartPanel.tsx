import React from "react";
import { MarketQuote } from "@/types";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
}

function chartPath(values: number[], w: number, h: number, pad: number) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const iw = w - pad * 2;
  const ih = h - pad * 2;
  const pts = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * iw;
    const y = pad + (1 - (v - min) / span) * ih;
    return [x, y] as const;
  });
  const line = "M " + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L ");
  const area = line + ` L ${pts[pts.length - 1][0].toFixed(1)},${(h - pad).toFixed(1)} L ${pts[0][0].toFixed(1)},${(h - pad).toFixed(1)} Z`;
  return { line, area };
}

function StockChartImage({ quote }: { quote: MarketQuote }) {
  const values = (quote.sparkline || []).filter((v) => Number.isFinite(v) && v > 0);
  const up = quote.changePercent >= 0;
  const color = up ? "#16A34A" : "#DC2626";
  const gid = `g-${quote.symbol.replace(/[^a-zA-Z0-9]/g, "")}-${up ? "u" : "d"}`;
  const W = 420;
  const H = 180;
  const pad = 14;
  const grid = [0, 1, 2, 3].map((i) => pad + (i / 3) * (H - pad * 2));

  // fallback decorative chart when live/snapshot values are unavailable
  const fallback = [100, 102, 101, 104, 103, 106, 105, 108, 107, 110, 109, 112, 111, 114, 116, 115, 118, 120];
  const series = values.length >= 2 ? values : fallback;
  const displayUp = values.length >= 2 ? up : true;
  const displayColor = values.length >= 2 ? color : "#64748B";
  const dgid = values.length >= 2 ? gid : `gf-${quote.symbol.replace(/[^a-zA-Z0-9]/g, "")}`;

  const { line, area } = chartPath(series, W, H, pad);
  const min = Math.min(...series);
  const max = Math.max(...series);
  const last = series[series.length - 1];
  const lastX = pad + ((series.length - 1) / (series.length - 1)) * (W - pad * 2);
  const span = max - min || 1;
  const lastY = pad + (1 - (last - min) / span) * (H - pad * 2);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[180px] rounded-xl bg-[#FAFAFA] border border-[#EFEFEF]" role="img" aria-label={`${quote.name} chart snapshot`}>
      <defs>
        <linearGradient id={dgid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={displayColor} stopOpacity="0.22" />
          <stop offset="100%" stopColor={displayColor} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {grid.map((y, i) => <line key={i} x1={pad} x2={W - pad} y1={y} y2={y} stroke="#EAEAEA" strokeDasharray="4 4" />)}
      <path d={area} fill={`url(#${dgid})`} />
      <path d={line} fill="none" stroke={displayColor} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={lastX} cy={lastY} r="3.5" fill={displayColor} />
      <circle cx={lastX} cy={lastY} r="7" fill={displayColor} opacity="0.12" />
      {values.length < 2 && <text x={W / 2} y={H / 2} textAnchor="middle" fontSize="11" fill="#888">Chart snapshot</text>}
    </svg>
  );
}

export function MarketChartPanel({ quotes }: { quotes: MarketQuote[] }) {
  const items = quotes;
  return (
    <div className="-mx-4 px-4 sm:mx-0 sm:px-0">
      <div className="grid grid-flow-col auto-cols-[85%] sm:auto-cols-[360px] gap-5 overflow-x-auto pb-4 snap-x snap-mandatory">
        {items.map((q) => {
          const up = q.changePercent >= 0;
          const hasValue = q.value > 0;
          return (
            <article key={q.symbol} className="snap-start rounded-2xl border border-[#EBEBEB] bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#717171]">{q.shortName}</p>
                  <h3 className="text-sm font-semibold text-[#222222] truncate">{q.name}</h3>
                </div>
                <span className={`inline-flex items-center gap-1 text-xs font-semibold ${hasValue ? (up ? "text-emerald-600" : "text-rose-600") : "text-[#717171]"}`}>
                  {hasValue ? (up ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />) : null}
                  {hasValue ? `${up ? "+" : ""}${q.changePercent.toFixed(2)}%` : "Snapshot"}
                </span>
              </div>
              <StockChartImage quote={q} />
              <div className="mt-3 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#999]">Value</p>
                  <p className="text-base font-semibold text-[#222222] tabular-nums">{hasValue ? fmt(q.value) : "—"}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wider text-[#999]">Change</p>
                  <p className={`text-xs font-semibold tabular-nums ${hasValue ? (up ? "text-emerald-600" : "text-rose-600") : "text-[#717171]"}`}>{hasValue ? `${up ? "+" : ""}${fmt(q.change)}` : "—"}</p>
                </div>
              </div>
              <p className="mt-2 text-[10px] text-[#999]">{q.region} · Chart snapshot</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
