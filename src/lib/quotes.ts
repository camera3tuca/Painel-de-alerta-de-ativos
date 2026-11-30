import { useEffect, useSyncExternalStore } from "react";
import { createServerFn } from "@tanstack/react-start";
import {
  applyMarketData,
  getMarketRevision,
  markMarketError,
  markMarketLoading,
  subscribeMarket,
  type Currency,
  type IndexCard,
  type QuotePatch,
} from "@/lib/market";
import { usePulso } from "@/lib/store";

type YahooBar = {
  price: number;
  change: number;
  currency: Currency;
  name: string;
  time: number;
  closes: number[];
  sessionTimes: number[];
};

type QuoteBundle = {
  quotes: QuotePatch[];
  indices: IndexCard[];
  fetchedAt: number;
  asOf: number | null;
};

const INDEXES = [
  { id: "ibov", name: "IBOV", symbol: "^BVSP", format: "number" },
  { id: "ifix", name: "IFIX", symbol: "IFIX.SA", format: "number" },
  { id: "spx", name: "S&P 500", symbol: "^GSPC", format: "number" },
  { id: "usd", name: "Dólar", symbol: "BRL=X", format: "brl" },
  { id: "btc", name: "Bitcoin", symbol: "BTC-USD", format: "btc" },
] as const;

const cache = new Map<string, { at: number; bundle: QuoteBundle }>();
const CACHE_MS = 45_000;

function toYahoo(ticker: string) {
  if (ticker === "BTC" || ticker === "BITCOIN") return "BTC-USD";
  if (/^[A-Z]{1,5}$/.test(ticker)) return ticker;
  return `${ticker}.SA`;
}

function formatIndex(format: (typeof INDEXES)[number]["format"], price: number) {
  if (format === "brl") return price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  if (format === "btc") {
    return `US$ ${(price / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} mil`;
  }
  return price.toLocaleString("pt-BR", { maximumFractionDigits: 0 });
}

async function fetchYahoo(symbol: string): Promise<YahooBar | null> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=5d`;
  try {
    const response = await fetch(url, {
      headers: { accept: "application/json", "user-agent": "Pulso/1.0" },
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) return null;
    const body = (await response.json()) as {
      chart?: { result?: Array<{ meta?: Record<string, unknown>; timestamp?: number[]; indicators?: { quote?: Array<{ close?: Array<number | null> }> } }> };
    };
    const result = body.chart?.result?.[0];
    const meta = result?.meta;
    const price = Number(meta?.regularMarketPrice);
    if (!result || !Number.isFinite(price)) return null;
    const previous = Number(meta?.chartPreviousClose);
    const reported = Number(meta?.regularMarketChangePercent);
    const change = Number.isFinite(reported)
      ? reported
      : Number.isFinite(previous) && previous !== 0
        ? ((price - previous) / previous) * 100
        : 0;
    const timestamps = result.timestamp ?? [];
    const rawCloses = result.indicators?.quote?.[0]?.close ?? [];
    const closes: number[] = [];
    const sessionTimes: number[] = [];
    timestamps.forEach((time, index) => {
      const close = rawCloses[index];
      if (typeof close === "number" && Number.isFinite(close)) {
        closes.push(close);
        sessionTimes.push(time * 1000);
      }
    });
    const currency = meta?.currency === "USD" ? "USD" : "BRL";
    const name = String(meta?.shortName || meta?.longName || "");
    const time = Number(meta?.regularMarketTime);
    return {
      price,
      change,
      currency,
      name,
      time: Number.isFinite(time) ? time * 1000 : Date.now(),
      closes,
      sessionTimes,
    };
  } catch {
    return null;
  }
}

async function mapPool<T, R>(items: readonly T[], limit: number, task: (item: T) => Promise<R>) {
  const output: R[] = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      output[index] = await task(items[index]!);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return output;
}

async function loadBundle(tickers: string[]): Promise<QuoteBundle> {
  const key = tickers.slice().sort().join(",");
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.bundle;

  const [bars, indexBars] = await Promise.all([
    mapPool(tickers, 6, async (ticker) => ({ ticker, bar: await fetchYahoo(toYahoo(ticker)) })),
    mapPool(INDEXES, 5, async (item) => ({ item, bar: await fetchYahoo(item.symbol) })),
  ]);

  const quotes: QuotePatch[] = bars
    .filter((row): row is { ticker: string; bar: YahooBar } => Boolean(row.bar))
    .map((row) => ({
      ticker: row.ticker,
      price: row.bar.price,
      change: row.bar.change,
      currency: row.bar.currency,
      name: row.bar.name,
      closes: row.bar.closes,
      sessionTimes: row.bar.sessionTimes,
      time: row.bar.time,
    }));

  const indices: IndexCard[] = indexBars
    .filter((row): row is { item: (typeof INDEXES)[number]; bar: YahooBar } => Boolean(row.bar))
    .map((row) => ({
      id: row.item.id,
      name: row.item.name,
      value: formatIndex(row.item.format, row.bar.price),
      change: row.bar.change,
    }));

  const equityTimes = quotes.map((quote) => quote.time).filter((time): time is number => typeof time === "number");
  const bundle: QuoteBundle = {
    quotes,
    indices,
    fetchedAt: Date.now(),
    asOf: equityTimes.length > 0 ? Math.min(...equityTimes) : null,
  };
  if (quotes.length > 0 || indices.length > 0) cache.set(key, { at: Date.now(), bundle });
  return bundle;
}

export const getQuotes = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = (input as { tickers?: unknown } | null)?.tickers;
    const tickers = Array.isArray(raw) ? raw : [];
    const clean = [
      ...new Set(
        tickers
          .map((item) => String(item).trim().toUpperCase())
          .filter((item) => /^[A-Z0-9.]{1,12}$/.test(item)),
      ),
    ].slice(0, 40);
    return { tickers: clean };
  })
  .handler(async ({ data }) => loadBundle(data.tickers));

export function useMarketFeed() {
  const follows = usePulso((state) => state.follows);
  const revision = useSyncExternalStore(subscribeMarket, getMarketRevision, getMarketRevision);
  const key = follows.join(",");

  useEffect(() => {
    let stop = false;
    async function run() {
      markMarketLoading();
      try {
        const bundle = await getQuotes({ data: { tickers: follows } });
        if (stop) return;
        if (bundle.quotes.length === 0 && bundle.indices.length === 0) {
          markMarketError();
          return;
        }
        applyMarketData(bundle);
      } catch {
        if (!stop) markMarketError();
      }
    }
    void run();
    const timer = window.setInterval(() => void run(), 60_000);
    return () => {
      stop = true;
      window.clearInterval(timer);
    };
  }, [follows, key]);

  return revision;
}
