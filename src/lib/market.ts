export type Currency = "BRL" | "USD";

export type AssetClass =
  | "Ações"
  | "FIIs"
  | "ETFs"
  | "BDRs"
  | "Stocks"
  | "Fiagro"
  | "FI-Infra"
  | "Cripto"
  | "Tesouro"
  | "Outros";

export type Asset = {
  ticker: string;
  name: string;
  klass: AssetClass;
  price: number;
  change: number;
  currency: Currency;
  yieldPct?: number;
  dividend?: { kind: string; amount: number; dataCom: string; pay: string };
};

export type QuotePatch = {
  ticker: string;
  price: number;
  change: number;
  currency: Currency;
  name?: string;
  closes?: number[];
  sessionTimes?: number[];
  time?: number;
};

export type IndexCard = { id: string; name: string; value: string; change: number };

export type MarketStatus = {
  state: "idle" | "loading" | "live" | "error";
  fetchedAt: number | null;
  asOf: number | null;
};

export const CATALOG: Asset[] = [
  { ticker: "XPBR31", name: "XP Inc.", klass: "BDRs", price: 97.52, change: 7.4, currency: "BRL" },
  { ticker: "AMD", name: "Advanced Micro Devices", klass: "Stocks", price: 424.54, change: 4.56, currency: "USD" },
  { ticker: "BCSA34", name: "BDR BCSA", klass: "BDRs", price: 66.35, change: 4.32, currency: "BRL" },
  { ticker: "ANTH34", name: "BDR ANTH", klass: "BDRs", price: 63.63, change: 4.14, currency: "BRL" },
  { ticker: "BPAC11", name: "BTG Pactual", klass: "Ações", price: 60.27, change: 2.08, currency: "BRL", yieldPct: 3.1 },
  { ticker: "TSLA34", name: "Tesla", klass: "BDRs", price: 68.86, change: 1.71, currency: "BRL" },
  { ticker: "JPM", name: "JPMorgan", klass: "Stocks", price: 322.96, change: 1.96, currency: "USD" },
  { ticker: "A1MD34", name: "AMD", klass: "BDRs", price: 293.6, change: 1.07, currency: "BRL" },
  { ticker: "QCOM34", name: "Qualcomm", klass: "BDRs", price: 81.31, change: 0.77, currency: "BRL" },
  { ticker: "WALM34", name: "Walmart", klass: "BDRs", price: 47.67, change: 0.91, currency: "BRL" },
  { ticker: "NVDA", name: "Nvidia", klass: "Stocks", price: 150.49, change: 0.8, currency: "USD" },
  { ticker: "C2RW34", name: "BDR C2RW", klass: "BDRs", price: 54.65, change: 0.02, currency: "BRL" },
  { ticker: "TEXA34", name: "Texas Instruments", klass: "BDRs", price: 103.2, change: -0.39, currency: "BRL" },
  { ticker: "M1RN34", name: "Moderna", klass: "BDRs", price: 62.88, change: -2.21, currency: "BRL" },
  { ticker: "A1MT34", name: "BDR A1MT", klass: "BDRs", price: 177.07, change: -2.23, currency: "BRL" },
  { ticker: "MRCK34", name: "Merck", klass: "BDRs", price: 97.99, change: -2.98, currency: "BRL" },
  { ticker: "JPMC34", name: "JPMorgan", klass: "BDRs", price: 179.07, change: -3.28, currency: "BRL" },
  { ticker: "A1PH34", name: "BDR A1PH", klass: "BDRs", price: 34.66, change: -3.59, currency: "BRL" },
  { ticker: "GOGL34", name: "Alphabet", klass: "BDRs", price: 127.26, change: -4.53, currency: "BRL" },
  { ticker: "NVDC34", name: "Nvidia", klass: "BDRs", price: 17.29, change: -4.53, currency: "BRL" },
  { ticker: "PETR4", name: "Petrobras PN", klass: "Ações", price: 37.86, change: 1.42, currency: "BRL", yieldPct: 12.4, dividend: { kind: "Dividendo", amount: 1.12, dataCom: "12 dez", pay: "28 dez" } },
  { ticker: "VALE3", name: "Vale ON", klass: "Ações", price: 62.15, change: -0.86, currency: "BRL", yieldPct: 8.1, dividend: { kind: "JCP", amount: 0.84, dataCom: "18 dez", pay: "08 jan" } },
  { ticker: "ITUB4", name: "Itaú PN", klass: "Ações", price: 36.4, change: 0.54, currency: "BRL", yieldPct: 7.2 },
  { ticker: "WEGE3", name: "WEG ON", klass: "Ações", price: 54.8, change: 2.31, currency: "BRL" },
  { ticker: "BBAS3", name: "Banco do Brasil", klass: "Ações", price: 27.95, change: -1.4, currency: "BRL", yieldPct: 9.5 },
  { ticker: "MXRF11", name: "Maxi Renda", klass: "FIIs", price: 10.12, change: 0.2, currency: "BRL", yieldPct: 11.8, dividend: { kind: "Rendimento", amount: 0.1, dataCom: "28 nov", pay: "14 dez" } },
  { ticker: "HGLG11", name: "CSHG Logística", klass: "FIIs", price: 161.4, change: -0.35, currency: "BRL", yieldPct: 8.4, dividend: { kind: "Rendimento", amount: 1.1, dataCom: "30 nov", pay: "13 dez" } },
  { ticker: "XPML11", name: "XP Malls", klass: "FIIs", price: 112.8, change: 0.62, currency: "BRL", yieldPct: 8.9 },
  { ticker: "BOVA11", name: "Ibovespa", klass: "ETFs", price: 128.6, change: -0.13, currency: "BRL" },
  { ticker: "IVVB11", name: "S&P 500", klass: "ETFs", price: 380.2, change: 1.6, currency: "BRL" },
  { ticker: "HASH11", name: "Hashdex Cripto", klass: "ETFs", price: 48.9, change: -1.49, currency: "BRL" },
  { ticker: "AAPL34", name: "Apple", klass: "BDRs", price: 62.4, change: 0.9, currency: "BRL" },
  { ticker: "MSFT34", name: "Microsoft", klass: "BDRs", price: 90.2, change: 0.4, currency: "BRL" },
  { ticker: "BTC", name: "Bitcoin", klass: "Cripto", price: 59733.73, change: -1.49, currency: "USD" },
  { ticker: "LFT29", name: "Tesouro Selic 2029", klass: "Tesouro", price: 16842.3, change: 0.04, currency: "BRL" },
  { ticker: "IPCA35", name: "Tesouro IPCA+ 2035", klass: "Tesouro", price: 3421.1, change: -0.18, currency: "BRL" },
];

const BY_TICKER = new Map(CATALOG.map((asset) => [asset.ticker, asset]));
const patches = new Map<string, QuotePatch>();
let indexLive: IndexCard[] | null = null;
let revision = 0;
let marketStatus: MarketStatus = { state: "idle", fetchedAt: null, asOf: null };
const listeners = new Set<() => void>();

function emit() {
  revision += 1;
  for (const listener of listeners) listener();
}

export function subscribeMarket(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getMarketRevision() {
  return revision;
}

export function getMarketStatus(): MarketStatus {
  return marketStatus;
}

export function markMarketLoading() {
  if (marketStatus.state === "live") return;
  marketStatus = { ...marketStatus, state: "loading" };
  emit();
}

export function markMarketError() {
  marketStatus = { ...marketStatus, state: patches.size > 0 ? "live" : "error" };
  emit();
}

export function applyMarketData(input: { quotes: QuotePatch[]; indices: IndexCard[]; fetchedAt: number; asOf: number | null }) {
  for (const quote of input.quotes) patches.set(quote.ticker, quote);
  const merged = new Map<string, IndexCard>(INDICES.map((item) => [item.id, { ...item }]));
  for (const item of indexLive ?? []) merged.set(item.id, item);
  for (const item of input.indices) merged.set(item.id, item);
  indexLive = INDICES.map((item) => merged.get(item.id) ?? { ...item });
  const times = input.quotes.map((quote) => quote.time).filter((time): time is number => typeof time === "number");
  const asOf = input.asOf ?? (times.length > 0 ? Math.min(...times) : marketStatus.asOf);
  marketStatus = { state: "live", fetchedAt: input.fetchedAt, asOf };
  emit();
}

export function resolveAsset(ticker: string): Asset {
  const symbol = ticker.trim().toUpperCase();
  const base = BY_TICKER.get(symbol) ?? {
    ticker: symbol,
    name: "Fora da base",
    klass: "Outros" as const,
    price: 0,
    change: 0,
    currency: "BRL" as const,
  };
  const live = patches.get(symbol);
  if (!live || !Number.isFinite(live.price)) return base;
  return {
    ...base,
    price: live.price,
    change: live.change,
    currency: live.currency,
    name: base.name === "Fora da base" && live.name ? live.name : base.name,
  };
}

export function searchAssets(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return CATALOG.slice(0, 6);
  return CATALOG.filter(
    (asset) => asset.ticker.toLowerCase().includes(q) || asset.name.toLowerCase().includes(q),
  ).slice(0, 8);
}

export const INDICES: readonly IndexCard[] = [
  { id: "ibov", name: "IBOV", value: "176.573", change: -0.13 },
  { id: "ifix", name: "IFIX", value: "3.664", change: 2.38 },
  { id: "spx", name: "S&P 500", value: "7.297", change: 1.6 },
  { id: "usd", name: "Dólar", value: "R$ 5,54", change: -3.51 },
  { id: "btc", name: "Bitcoin", value: "US$ 59,7 mil", change: -1.49 },
];

export function getIndices(): IndexCard[] {
  return indexLive ?? INDICES.map((item) => ({ ...item }));
}

export function listChange(tickers: string[]) {
  if (tickers.length === 0) return 0;
  const total = tickers.reduce((sum, ticker) => sum + resolveAsset(ticker).change, 0);
  return total / tickers.length;
}

export function weekSeries(tickers: string[]) {
  const packs = tickers
    .map((ticker) => patches.get(ticker))
    .filter((patch): patch is QuotePatch => Boolean(patch?.closes && patch.closes.length >= 2));
  if (packs.length > 0) {
    const size = Math.min(5, ...packs.map((pack) => pack.closes!.length));
    const times = (packs[0]?.sessionTimes ?? []).slice(-size);
    const labels =
      times.length === size
        ? times.map((time, index) =>
            index === times.length - 1
              ? "Último"
              : new Date(time)
                  .toLocaleDateString("pt-BR", { weekday: "short", timeZone: "America/Sao_Paulo" })
                  .replace(".", ""),
          )
        : ["1", "2", "3", "4", "Último"].slice(-size);
    const values = Array.from({ length: size }, (_, index) => {
      const returns = packs.map((pack) => {
        const closes = pack.closes!.slice(-size);
        const base = closes[0] || 1;
        return ((closes[index]! - base) / base) * 100;
      });
      return returns.reduce((sum, value) => sum + value, 0) / returns.length;
    });
    return { labels, values };
  }

  const end = listChange(tickers);
  const wobble = [-0.42, 0.18, -0.22, 0.51, -0.16, 0.08, 0];
  let acc = 0;
  const walked = wobble.map((step) => {
    acc += step + end / 7;
    return acc;
  });
  const shift = end - walked[walked.length - 1]!;
  return {
    labels: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Hoje"],
    values: walked.map((value) => value + shift),
  };
}

export const PORTFOLIO = [
  "XPBR31",
  "AMD",
  "BCSA34",
  "ANTH34",
  "BPAC11",
  "TSLA34",
  "JPM",
  "A1MD34",
  "QCOM34",
  "WALM34",
  "NVDA",
  "C2RW34",
  "TEXA34",
  "M1RN34",
  "A1MT34",
  "MRCK34",
  "JPMC34",
  "A1PH34",
  "GOGL34",
  "NVDC34",
];
