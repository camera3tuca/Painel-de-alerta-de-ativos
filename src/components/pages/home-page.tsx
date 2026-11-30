import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Money, Pct, WeekChart } from "@/components/bits";
import { MarketNote } from "@/components/market-note";
import { WhatsAppThread } from "@/components/phone";
import { buildBubbles } from "@/lib/feed";
import { getIndices, getMarketRevision, listChange, resolveAsset, subscribeMarket, weekSeries } from "@/lib/market";
import { planById } from "@/lib/plans";
import { usePulso } from "@/lib/store";

export function HomePage() {
  const name = usePulso((state) => state.name);
  const plan = usePulso((state) => state.plan);
  const follows = usePulso((state) => state.follows);
  const prefs = usePulso((state) => state.prefs);
  const variationPct = usePulso((state) => state.variationPct);
  const whatsapp = usePulso((state) => state.whatsapp);
  const chat = usePulso((state) => state.chat);
  const sendCommand = usePulso((state) => state.sendCommand);
  const openWa = usePulso((state) => state.openWa);
  const revision = useSyncExternalStore(subscribeMarket, getMarketRevision, getMarketRevision);
  const [greet, setGreet] = useState("Olá");

  useEffect(() => {
    const hour = new Date().getHours();
    setGreet(hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite");
  }, []);

  const bubbles = useMemo(
    () => buildBubbles({ follows, prefs, plan, variationPct, name }),
    [follows, prefs, plan, variationPct, name, revision],
  );
  const assets = follows.map(resolveAsset);
  const change = listChange(follows);
  const hot = assets.filter((asset) => Math.abs(asset.change) >= variationPct && asset.price > 0).length;
  const series = weekSeries(follows);
  const ranked = [...assets].filter((asset) => asset.price > 0).sort((a, b) => b.change - a.change);
  const current = planById(plan);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="order-2 min-w-0 space-y-5 lg:order-1 lg:col-start-1 lg:row-start-1">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-widest text-faint">Hoje no pregão</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">
              {greet}, {name}
            </h1>
          </div>
          <button type="button" onClick={openWa} className="rounded-full border border-border bg-surface px-3 py-2 text-left text-xs">
            <span className="block font-medium text-fg">{current.name}</span>
            <span className="font-mono text-faint">{whatsapp ?? "WhatsApp desconectado"}</span>
          </button>
        </header>
        <MarketNote />

        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {getIndices().map((item) => (
            <div key={item.id} className="shrink-0 rounded-md border border-border bg-surface px-3 py-2">
              <p className="text-xs text-faint">{item.name}</p>
              <p className="font-mono text-sm">{item.value}</p>
              <Pct value={item.change} className="text-xs" />
            </div>
          ))}
        </div>

        <section className="rounded-lg border border-border bg-surface p-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs text-faint">Sua lista</p>
              <p className="font-mono text-2xl font-semibold">
                <Pct value={change} />
              </p>
              <p className="text-sm text-muted">
                {follows.length} ativos · {hot} passaram de {variationPct.toLocaleString("pt-BR")}% ·{" "}
                <Link to="/como-funciona" className="text-brand">
                  como funciona
                </Link>
              </p>
            </div>
            <Link to="/ativos" className="text-sm font-medium text-brand">
              Abrir lista
            </Link>
          </div>
          <WeekChart values={series.values} />
          <div className="mt-1 flex justify-between text-xs text-faint">
            {series.labels.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-lg border border-border">
          <div className="flex items-center justify-between bg-surface-2 px-4 py-3">
            <h2 className="text-sm font-semibold">Quem mais se mexeu</h2>
            <span className="text-xs text-faint">variação no dia</span>
          </div>
          <ul>
            {ranked.slice(0, 6).map((asset) => (
              <li key={asset.ticker} className="flex items-center gap-3 border-t border-border px-4 py-3">
                <span className={asset.change >= 0 ? "size-2.5 rounded-full bg-up" : "size-2.5 rounded-full bg-down"} />
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm font-semibold">{asset.ticker}</p>
                  <p className="truncate text-xs text-faint">{asset.name}</p>
                </div>
                <div className="text-right">
                  <Money value={asset.price} currency={asset.currency} className="block text-sm" />
                  <Pct value={asset.change} className="text-xs" />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <aside className="order-1 lg:sticky lg:top-6 lg:order-2 lg:col-start-2 lg:row-start-1">
        <p className="mb-2 text-xs uppercase tracking-widest text-faint">Como chega no WhatsApp</p>
        <WhatsAppThread
          bubbles={bubbles}
          chat={chat}
          connected={Boolean(whatsapp)}
          phone={whatsapp}
          onSend={sendCommand}
        />
        <p className="mt-2 text-center text-xs text-faint">Experimente: Atualização, Carteira ou Preço XPBR31</p>
      </aside>
    </div>
  );
}
