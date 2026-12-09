import {
  EconomicEvent,
  MarketIndexDefinition,
  MarketNewsItem,
  MarketQuote,
  MarketSnapshot,
} from "@/types";
import { getSettings } from "@/lib/settings";

export const MARKET_INDEX_DEFINITIONS: Record<string, MarketIndexDefinition> = {
  "^GSPC": { symbol: "^GSPC", name: "S&P 500", shortName: "S&P 500", region: "United States" },
  "^IXIC": { symbol: "^IXIC", name: "NASDAQ Composite", shortName: "NASDAQ", region: "United States" },
  "^DJI": { symbol: "^DJI", name: "Dow Jones Industrial Average", shortName: "Dow Jones", region: "United States" },
  "^RUT": { symbol: "^RUT", name: "Russell 2000", shortName: "Russell 2000", region: "United States" },
  "^FTSE": { symbol: "^FTSE", name: "FTSE 100", shortName: "FTSE 100", region: "United Kingdom" },
  "^GDAXI": { symbol: "^GDAXI", name: "DAX", shortName: "DAX", region: "Germany" },
  "^FCHI": { symbol: "^FCHI", name: "CAC 40", shortName: "CAC 40", region: "France" },
  "^STOXX50E": { symbol: "^STOXX50E", name: "Euro Stoxx 50", shortName: "Euro Stoxx 50", region: "Europe" },
  "^N225": { symbol: "^N225", name: "Nikkei 225", shortName: "Nikkei 225", region: "Japan" },
  "^HSI": { symbol: "^HSI", name: "Hang Seng Index", shortName: "Hang Seng", region: "Hong Kong" },
  "000001.SS": { symbol: "000001.SS", name: "SSE Composite", shortName: "SSE Composite", region: "China" },
  "^NSEI": { symbol: "^NSEI", name: "NIFTY 50", shortName: "NIFTY 50", region: "India" },
  "^BSESN": { symbol: "^BSESN", name: "BSE Sensex", shortName: "Sensex", region: "India" },
  "^AXJO": { symbol: "^AXJO", name: "S&P/ASX 200", shortName: "ASX 200", region: "Australia" },
  "^KS11": { symbol: "^KS11", name: "KOSPI", shortName: "KOSPI", region: "South Korea" },
  "^BVSP": { symbol: "^BVSP", name: "Bovespa", shortName: "Bovespa", region: "Brazil" },
  "AAPL": { symbol: "AAPL", name: "Apple Inc.", shortName: "Apple", region: "United States" },
  "MSFT": { symbol: "MSFT", name: "Microsoft Corporation", shortName: "Microsoft", region: "United States" },
  "NVDA": { symbol: "NVDA", name: "NVIDIA Corporation", shortName: "NVIDIA", region: "United States" },
  "AMZN": { symbol: "AMZN", name: "Amazon.com, Inc.", shortName: "Amazon", region: "United States" },
  "GOOGL": { symbol: "GOOGL", name: "Alphabet Inc.", shortName: "Alphabet", region: "United States" },
  "TSLA": { symbol: "TSLA", name: "Tesla, Inc.", shortName: "Tesla", region: "United States" },
  "META": { symbol: "META", name: "Meta Platforms, Inc.", shortName: "Meta", region: "United States" },
};

const YAHOO_BASE = "https://query1.finance.yahoo.com";
const CALENDAR_URL = "https://nfs.faireconomy.media/ff_calendar_thisweek.json";

interface MarketCache {
  snapshot?: MarketSnapshot;
  expiresAt: number;
}

const globalForMarkets = globalThis as unknown as {
  _brooksfieldMarkets?: MarketCache;
};

function cache(): MarketCache {
  return (globalForMarkets._brooksfieldMarkets ||= { expiresAt: 0 });
}

async function fetchJson<T>(url: string, timeoutMs = 9000): Promise<T> {
  const response = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122 Safari/537.36",
      Accept: "application/json,text/plain,*/*",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    throw new Error(`Provider responded ${response.status}`);
  }
  return (await response.json()) as T;
}

function num(value: unknown, fallback = 0): number {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function resolveMarketState(meta: {
  currentTradingPeriod?: { regular?: { start?: number; end?: number } };
}): MarketQuote["marketState"] {
  const regular = meta.currentTradingPeriod?.regular;
  if (!regular?.start || !regular?.end) return "unknown";
  const nowSeconds = Date.now() / 1000;
  return nowSeconds >= regular.start && nowSeconds < regular.end ? "open" : "closed";
}

interface YahooChartResponse {
  chart?: {
    result?: Array<{
      meta?: {
        currency?: string;
        symbol?: string;
        regularMarketPrice?: number;
        chartPreviousClose?: number;
        previousClose?: number;
        regularMarketDayHigh?: number;
        regularMarketDayLow?: number;
        regularMarketTime?: number;
        currentTradingPeriod?: { regular?: { start?: number; end?: number } };
        exchangeTimezoneName?: string;
      };
      timestamp?: number[];
      indicators?: { quote?: Array<{ close?: Array<number | null> }> };
    }>;
    error?: { description?: string } | null;
  };
}

async function fetchYahooQuote(definition: MarketIndexDefinition): Promise<MarketQuote> {
  const encoded = encodeURIComponent(definition.symbol);
  const bases = ["https://query2.finance.yahoo.com", "https://query1.finance.yahoo.com"];
  let lastErr: unknown;
  let data: YahooChartResponse | null = null;
  for (const base of bases) {
    for (const q of ["range=1mo&interval=1d", "range=5d&interval=1d", "range=1d&interval=5m"]) {
      try {
        data = await fetchJson<YahooChartResponse>(`${base}/v8/finance/chart/${encoded}?${q}`);
        if (data?.chart?.result?.[0]?.meta?.regularMarketPrice != null) { lastErr = null; break; }
      } catch (e) { lastErr = e; data = null; }
    }
    if (data?.chart?.result?.[0]?.meta?.regularMarketPrice != null) break;
  }
  if (!data) throw lastErr || new Error(`No quote returned for ${definition.shortName}`);
  const result = data.chart?.result?.[0];
  const meta = result?.meta;
  if (!result || !meta || !Number.isFinite(meta.regularMarketPrice)) {
    throw new Error(`No quote returned for ${definition.shortName}`);
  }

  const closes = (result.indicators?.quote?.[0]?.close || []).filter(
    (value): value is number => typeof value === "number" && Number.isFinite(value)
  );
  const price = num(meta.regularMarketPrice);
  const previousClose = num(meta.chartPreviousClose ?? meta.previousClose, price);
  const change = price - previousClose;
  const changePercent = previousClose > 0 ? (change / previousClose) * 100 : 0;
  const marketTime = meta.regularMarketTime ? meta.regularMarketTime * 1000 : Date.now();

  return {
    ...definition,
    value: price,
    change,
    changePercent,
    previousClose,
    open: closes[0] ?? previousClose,
    dayHigh: num(meta.regularMarketDayHigh, price),
    dayLow: num(meta.regularMarketDayLow, price),
    currency: meta.currency || "USD",
    sparkline: closes.length > 1 ? closes : [previousClose, price],
    marketState: resolveMarketState(meta),
    asOf: new Date(marketTime).toISOString(),
    fetchedAt: new Date().toISOString(),
    source: "Yahoo Finance",
    delayed: true,
  };
}

interface FmpQuote {
  symbol?: string;
  price?: number;
  change?: number;
  changesPercentage?: number;
  previousClose?: number;
  open?: number;
  dayHigh?: number;
  dayLow?: number;
  timestamp?: number;
}

async function fetchFmpQuote(definition: MarketIndexDefinition): Promise<MarketQuote> {
  const apiKey = process.env.FMP_API_KEY;
  if (!apiKey) throw new Error("Financial Modeling Prep API key is not configured");
  const encoded = encodeURIComponent(definition.symbol);
  const data = await fetchJson<FmpQuote[]>(
    `https://financialmodelingprep.com/api/v3/quote/${encoded}?apikey=${encodeURIComponent(apiKey)}`
  );
  const quote = Array.isArray(data) ? data[0] : undefined;
  if (!quote || !Number.isFinite(quote.price)) {
    throw new Error(`No quote returned for ${definition.shortName}`);
  }
  const price = num(quote.price);
  const previousClose = num(quote.previousClose, price - num(quote.change));
  const changePercent = num(quote.changesPercentage, previousClose ? ((price - previousClose) / previousClose) * 100 : 0);
  return {
    ...definition,
    value: price,
    change: num(quote.change, price - previousClose),
    changePercent,
    previousClose,
    open: num(quote.open, price),
    dayHigh: num(quote.dayHigh, price),
    dayLow: num(quote.dayLow, price),
    currency: "USD",
    sparkline: [previousClose, price],
    marketState: "unknown",
    asOf: new Date(quote.timestamp ? quote.timestamp * 1000 : Date.now()).toISOString(),
    fetchedAt: new Date().toISOString(),
    source: "Financial Modeling Prep",
    delayed: true,
  };
}

interface TwelveQuote {
  symbol?: string;
  close?: string;
  change?: string;
  percent_change?: string;
  high?: string;
  low?: string;
  open?: string;
  previous_close?: string;
  timestamp?: number;
}

const TWELVE_SYMBOL_MAP: Record<string, string> = {
  "^GSPC": "SPX",
  "^IXIC": "IXIC",
  "^DJI": "DJI",
  "^RUT": "RUT",
  "^FTSE": "FTSE",
  "^GDAXI": "DAX",
  "^FCHI": "CAC",
  "^STOXX50E": "STOXX50",
  "^N225": "N225",
  "^HSI": "HSI",
  "000001.SS": "000001.SS",
  "^NSEI": "NIFTY",
  "^BSESN": "SENSEX",
  "^AXJO": "ASX200",
  "^KS11": "KOSPI",
  "^BVSP": "BVSP",
};

async function fetchTwelveQuote(definition: MarketIndexDefinition): Promise<MarketQuote> {
  const apiKey = process.env.TWELVEDATA_API_KEY;
  if (!apiKey) throw new Error("Twelve Data API key is not configured");
  const symbol = TWELVE_SYMBOL_MAP[definition.symbol] || definition.symbol;
  const data = await fetchJson<TwelveQuote>(
    `https://api.twelvedata.com/quote?symbol=${encodeURIComponent(symbol)}&apikey=${encodeURIComponent(apiKey)}`
  );
  const price = Number(data.close);
  if (!Number.isFinite(price)) throw new Error(`No quote returned for ${definition.shortName}`);
  const previousClose = Number(data.previous_close) || price;
  return {
    ...definition,
    value: price,
    change: Number(data.change) || price - previousClose,
    changePercent: Number(data.percent_change) || 0,
    previousClose,
    open: Number(data.open) || price,
    dayHigh: Number(data.high) || price,
    dayLow: Number(data.low) || price,
    currency: "USD",
    sparkline: [previousClose, price],
    marketState: "unknown",
    asOf: new Date((data.timestamp || Date.now() / 1000) * 1000).toISOString(),
    fetchedAt: new Date().toISOString(),
    source: "Twelve Data",
    delayed: true,
  };
}

async function fetchQuoteForProvider(
  definition: MarketIndexDefinition,
  provider: string
): Promise<MarketQuote> {
  try {
    if (provider === "fmp") return await fetchFmpQuote(definition);
    if (provider === "twelvedata") return await fetchTwelveQuote(definition);
    return await fetchYahooQuote(definition);
  } catch (error) {
    if (provider !== "yahoo") {
      try {
        return await fetchYahooQuote(definition);
      } catch {
        throw error;
      }
    }
    throw error;
  }
}

interface YahooNewsSearchResponse {
  news?: Array<{
    uuid?: string;
    title?: string;
    publisher?: string;
    link?: string;
    providerPublishTime?: number;
    type?: string;
  }>;
}

const NEWS_TOPICS: Array<{ category: string; query: string }> = [
  { category: "Stock markets", query: "global stock market" },
  { category: "Economy", query: "economy inflation interest rates" },
  { category: "Crypto", query: "cryptocurrency bitcoin" },
];

async function fetchNews(): Promise<MarketNewsItem[]> {
  const results = await Promise.allSettled(
    NEWS_TOPICS.map(async (topic) => {
      const data = await fetchJson<YahooNewsSearchResponse>(
        `${YAHOO_BASE}/v1/finance/search?q=${encodeURIComponent(topic.query)}&newsCount=6&quotesCount=0`
      );
      return (data.news || [])
        .filter((item) => item.title && item.link)
        .map<MarketNewsItem>((item) => ({
          id: item.uuid || item.link || item.title || Math.random().toString(36),
          title: item.title as string,
          publisher: item.publisher || "Yahoo Finance",
          link: item.link as string,
          publishedAt: new Date((item.providerPublishTime || Date.now() / 1000) * 1000).toISOString(),
          category: topic.category,
        }));
    })
  );

  const combined: MarketNewsItem[] = [];
  for (const result of results) {
    if (result.status === "fulfilled") combined.push(...result.value);
  }

  const seen = new Set<string>();
  return combined
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .filter((item) => {
      const key = item.title.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 9);
}

interface ForexFactoryEvent {
  title?: string;
  country?: string;
  date?: string;
  impact?: string;
  forecast?: string;
  previous?: string;
}

async function fetchCalendar(): Promise<EconomicEvent[]> {
  const data = await fetchJson<ForexFactoryEvent[]>(CALENDAR_URL);
  if (!Array.isArray(data)) return [];
  const now = Date.now();
  const oneDayAgo = now - 24 * 60 * 60 * 1000;
  return data
    .filter((event) => event.title && event.date)
    .map<EconomicEvent>((event, index) => ({
      id: `${event.date || index}-${event.title}`,
      title: event.title as string,
      country: event.country || "Global",
      currency: event.country || "Global",
      date: new Date(event.date as string).toISOString(),
      impact: event.impact || "Low",
      forecast: event.forecast || "",
      previous: event.previous || "",
    }))
    .filter((event) => new Date(event.date).getTime() >= oneDayAgo)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 12);
}

function indicesFromSettings(): MarketIndexDefinition[] {
  const settings = getSettings();
  const symbols = settings.markets.indices?.length
    ? settings.markets.indices
    : Object.keys(MARKET_INDEX_DEFINITIONS);
  return symbols
    .map((symbol) => MARKET_INDEX_DEFINITIONS[symbol])
    .filter((definition): definition is MarketIndexDefinition => Boolean(definition));
}

export async function getMarketSnapshot(): Promise<MarketSnapshot> {
  const settings = getSettings();
  const cached = cache();
  if (cached.snapshot && cached.expiresAt > Date.now()) {
    return cached.snapshot;
  }

  const errors: string[] = [];
  const definitions = indicesFromSettings();
  const provider = settings.markets.provider;

  const quoteResults = await Promise.allSettled(
    definitions.map((definition) => fetchQuoteForProvider(definition, provider))
  );
  const quotes: MarketQuote[] = [];
  quoteResults.forEach((result, index) => {
    if (result.status === "fulfilled") {
      quotes.push(result.value);
    } else {
      errors.push(`${definitions[index].shortName}: ${result.reason instanceof Error ? result.reason.message : "unavailable"}`);
    }
  });

  let news: MarketNewsItem[] = [];
  if (settings.markets.showNews) {
    try {
      news = await fetchNews();
    } catch (error) {
      errors.push(`News: ${error instanceof Error ? error.message : "unavailable"}`);
    }
  }

  let calendar: EconomicEvent[] = [];
  if (settings.markets.showCalendar) {
    try {
      calendar = await fetchCalendar();
    } catch (error) {
      errors.push(`Calendar: ${error instanceof Error ? error.message : "unavailable"}`);
    }
  }

  const snapshot: MarketSnapshot = {
    quotes,
    news,
    calendar,
    fetchedAt: new Date().toISOString(),
    source:
      quotes[0]?.source ||
      (quotes.length === 0
        ? "Unavailable"
        : provider === "fmp"
          ? "Financial Modeling Prep"
          : provider === "twelvedata"
            ? "Twelve Data"
            : "Yahoo Finance"),
    delayed: quotes.every((quote) => quote.delayed),
    errors,
  };

  const ttl = Math.max(30, Math.min(settings.markets.refreshSeconds || 60, 300)) * 1000;
  cached.snapshot = snapshot;
  cached.expiresAt = Date.now() + ttl;
  return snapshot;
}
