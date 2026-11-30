import { brl, formatPct, usd } from "@/lib/format";
import { getIndices, getMarketStatus, listChange, resolveAsset, type Asset, type Currency } from "@/lib/market";
import { allows, planById, prefByKey, type PlanId, type PrefKey } from "@/lib/plans";

export type Row = { ticker: string; change: number; price: number; currency: Currency };

export type Bubble =
  | { id: string; time: string; kind: "welcome"; name: string; plan: string }
  | { id: string; time: string; kind: "batch"; timeLabel: string; rows: Row[] }
  | { id: string; time: string; kind: "move"; asset: Asset }
  | { id: string; time: string; kind: "close"; date: string; rows: Row[] }
  | { id: string; time: string; kind: "note"; title: string; body: string };

function marketWhen() {
  return getMarketStatus().asOf;
}

function marketClock(fallback: string) {
  const asOf = marketWhen();
  if (!asOf) return fallback;
  return new Date(asOf).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  });
}

function marketDate() {
  const asOf = marketWhen();
  return new Date(asOf ?? Date.now()).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
}

function money(asset: { price: number; currency: Currency }) {
  return asset.currency === "USD" ? usd(asset.price) : brl(asset.price);
}

export function priceOf(row: Row) {
  return row.currency === "USD" ? usd(row.price) : brl(row.price);
}

export function buildBubbles(input: {
  follows: string[];
  prefs: Record<PrefKey, boolean>;
  plan: PlanId;
  variationPct: number;
  name: string;
}): Bubble[] {
  const assets = input.follows.map(resolveAsset);
  const on = (key: PrefKey) => Boolean(input.prefs[key]) && allows(input.plan, prefByKey(key).min);
  const bubbles: Bubble[] = [
    {
      id: "welcome",
      time: "16:25",
      kind: "welcome",
      name: input.name || "Wilton",
      plan: planById(input.plan).name,
    },
  ];

  if (on("variation")) {
    const rows = assets
      .filter((asset) => Math.abs(asset.change) >= input.variationPct && asset.price > 0)
      .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
      .map((asset) => ({ ticker: asset.ticker, change: asset.change, price: asset.price, currency: asset.currency }));
    if (rows.length > 0) {
      bubbles.push({ id: "batch", time: marketClock("16:48"), kind: "batch", timeLabel: "último negócio", rows });
    }
    const singles = [...assets]
      .filter((asset) => Math.abs(asset.change) >= input.variationPct && asset.price > 0)
      .sort((a, b) => b.change - a.change);
    const picks = [singles.find((asset) => asset.change > 0), [...singles].reverse().find((asset) => asset.change < 0)].filter(
      (asset): asset is Asset => Boolean(asset),
    );
    const seen = new Set<string>();
    for (const asset of picks) {
      if (seen.has(asset.ticker)) continue;
      seen.add(asset.ticker);
      bubbles.push({
        id: `move-${asset.ticker}`,
        time: asset.change > 0 ? "16:54" : "17:06",
        kind: "move",
        asset,
      });
    }
  }

  if (on("close") && assets.length > 0) {
    const rows = [...assets]
      .filter((asset) => asset.price > 0)
      .sort((a, b) => b.change - a.change)
      .map((asset) => ({ ticker: asset.ticker, change: asset.change, price: asset.price, currency: asset.currency }));
    bubbles.push({ id: "close", time: marketClock("19:30"), kind: "close", date: marketDate(), rows });
  }

  if (on("dividends")) {
    const payer = assets.find((asset) => asset.dividend);
    if (payer?.dividend) {
      bubbles.push({
        id: `div-${payer.ticker}`,
        time: "09:41",
        kind: "note",
        title: payer.dividend.kind,
        body: `${payer.ticker} anunciou ${payer.dividend.kind.toLowerCase()} de ${brl(payer.dividend.amount)}. Data-com ${payer.dividend.dataCom}. Pagamento ${payer.dividend.pay}.`,
      });
    }
  }

  return bubbles;
}

export function alertMessage(input: { name: string; follows: string[]; variationPct: number }) {
  const hot = input.follows
    .map(resolveAsset)
    .filter((asset) => asset.price > 0 && Math.abs(asset.change) >= input.variationPct)
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
    .slice(0, 8);
  const head = `*Pulso* — ${input.name || "alerta"}`;
  if (hot.length === 0) {
    return `${head}\nNenhum ativo passou de ${input.variationPct.toLocaleString("pt-BR")}% no último negócio.`;
  }
  const lines = hot.map((asset) => `${asset.ticker} ${formatPct(asset.change)} · ${money(asset)}`);
  return `${head}\nAlertas de variação\n${lines.join("\n")}`;
}

export function quoteLine(ticker: string) {
  const asset = resolveAsset(ticker);
  if (!asset.price) return `Não achei cotação para ${ticker}.`;
  const side = asset.change >= 0 ? "subiu" : "caiu";
  return `${asset.ticker} (${asset.name}) ${side} ${formatPct(asset.change)}. Cotação atual: ${money(asset)}.`;
}

export { listChange, getIndices };
