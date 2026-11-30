import { useMemo, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { Lock, Plus, Search, Trash2 } from "lucide-react";
import { Modal, Money, Pct } from "@/components/bits";
import { MarketNote } from "@/components/market-note";
import { cn } from "@/lib/cn";
import { brl } from "@/lib/format";
import { type AssetClass, getMarketRevision, resolveAsset, searchAssets, subscribeMarket } from "@/lib/market";
import { allows, planById } from "@/lib/plans";
import { usePulso } from "@/lib/store";

const FILTERS: Array<AssetClass | "Todos"> = ["Todos", "BDRs", "Stocks", "Ações", "FIIs", "ETFs", "Cripto", "Tesouro"];

export function AtivosPage() {
  const follows = usePulso((state) => state.follows);
  const targets = usePulso((state) => state.targets);
  const plan = usePulso((state) => state.plan);
  const addFollow = usePulso((state) => state.addFollow);
  const removeFollow = usePulso((state) => state.removeFollow);
  const setTarget = usePulso((state) => state.setTarget);
  const openGate = usePulso((state) => state.openGate);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Todos");
  const [editing, setEditing] = useState<string | null>(null);
  const [targetDraft, setTargetDraft] = useState("");
  const cap = planById(plan).cap;
  const canTarget = allows(plan, "private");
  const revision = useSyncExternalStore(subscribeMarket, getMarketRevision, getMarketRevision);

  const rows = useMemo(() => {
    return follows
      .map(resolveAsset)
      .filter((asset) => filter === "Todos" || asset.klass === filter)
      .sort((a, b) => b.change - a.change);
  }, [follows, filter, revision]);

  const suggestions = searchAssets(query).filter((asset) => !follows.includes(asset.ticker));

  function add(ticker: string) {
    const result = addFollow(ticker);
    if (result === "ok") {
      toast.success(`${ticker.toUpperCase()} entrou na lista`);
      setQuery("");
      return;
    }
    if (result === "dup") toast("Esse ativo já está na lista");
    else if (result === "limit") {
      openGate("Lista cheia", `O plano ${planById(plan).name} acompanha até ${cap} ativos. Troque de plano ou remova um papel.`);
    } else toast.error("Use o código do ativo, como PETR4 ou NVDC34");
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-faint">Acompanhamento</p>
          <h1 className="text-2xl font-semibold tracking-tight">Ativos</h1>
          <MarketNote />
        </div>
        <p className="font-mono text-sm text-muted">
          {follows.length}/{cap}
        </p>
      </header>

      <form
        className="rounded-lg border border-border bg-surface p-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (query.trim()) add(query);
        }}
      >
        <label className="flex h-11 items-center gap-2 rounded-md border border-border bg-surface-2 px-3">
          <Search className="size-4 text-faint" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Busque um ativo — XPBR31, NVDC34, PETR4"
            className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
        </label>
        {query.trim() ? (
          <ul className="mt-2">
            {suggestions.map((asset) => (
              <li key={asset.ticker}>
                <button type="button" onClick={() => add(asset.ticker)} className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-surface-2">
                  <Plus className="size-4 text-brand" />
                  <span className="font-mono text-sm font-semibold">{asset.ticker}</span>
                  <span className="truncate text-sm text-muted">{asset.name}</span>
                  <span className="ml-auto text-xs text-faint">{asset.klass}</span>
                </button>
              </li>
            ))}
            {suggestions.length === 0 ? (
              <li>
                <button type="submit" className="w-full rounded-md px-2 py-3 text-left text-sm text-muted hover:bg-surface-2">
                  Adicionar {query.trim().toUpperCase()} mesmo assim
                </button>
              </li>
            ) : null}
          </ul>
        ) : (
          <p className="mt-2 text-xs text-faint">Confere o código: ele entra na lista exatamente como digitado.</p>
        )}
      </form>

      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={cn(
              "h-9 shrink-0 rounded-full border px-3 text-xs font-medium",
              filter === item ? "border-brand bg-brand/15 text-brand" : "border-border text-muted",
            )}
          >
            {item}
          </button>
        ))}
      </div>

      <ul className="overflow-hidden rounded-lg border border-border">
        {rows.length === 0 ? (
          <li className="px-4 py-10 text-center text-sm text-muted">Nenhum ativo nesse filtro.</li>
        ) : (
          rows.map((asset) => {
            const target = targets[asset.ticker];
            const hit = target != null && asset.price >= target;
            return (
              <li key={asset.ticker} className="flex items-center gap-3 border-t border-border px-3 py-3 first:border-t-0">
                <span className={asset.change >= 0 ? "size-2.5 shrink-0 rounded-full bg-up" : "size-2.5 shrink-0 rounded-full bg-down"} />
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm font-semibold">{asset.ticker}</p>
                  <p className="truncate text-xs text-faint">
                    {asset.name} · {asset.klass}
                  </p>
                </div>
                <div className="text-right">
                  <Money value={asset.price} currency={asset.currency} className="block text-sm" />
                  <Pct value={asset.change} className="text-xs" />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!canTarget) {
                      openGate("Preço-alvo é do Private", "Você marca um preço em cada ativo. Quando o pregão encosta nele, a mensagem sai na hora.");
                      return;
                    }
                    setEditing(asset.ticker);
                    setTargetDraft(target != null ? String(target).replace(".", ",") : "");
                  }}
                  className="hidden h-11 items-center gap-1 rounded-md border border-border px-2 text-xs sm:flex"
                >
                  {canTarget ? null : <Lock className="size-3" />}
                  {target == null ? "Alvo" : hit ? "Alvo atingido" : `Alvo ${brl(target)}`}
                </button>
                <button
                  type="button"
                  aria-label={`Remover ${asset.ticker}`}
                  onClick={() => {
                    removeFollow(asset.ticker);
                    toast(`${asset.ticker} saiu da lista`);
                  }}
                  className="grid size-11 place-items-center rounded-md text-faint hover:bg-surface-2 hover:text-down"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            );
          })
        )}
      </ul>

      <Modal open={editing != null} title={editing ? `Alvo de ${editing}` : "Alvo"} onClose={() => setEditing(null)}>
        <p className="text-sm text-muted">Quando a cotação chegar nesse preço, o Pulso manda um alerta de alvo.</p>
        <form
          className="mt-4 space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (!editing) return;
            const price = Number(targetDraft.replace(/\./g, "").replace(",", "."));
            if (!Number.isFinite(price) || price <= 0) {
              toast.error("Informe um preço válido");
              return;
            }
            setTarget(editing, price);
            toast.success("Alvo salvo");
            setEditing(null);
          }}
        >
          <input
            value={targetDraft}
            onChange={(event) => setTargetDraft(event.target.value)}
            inputMode="decimal"
            placeholder="100,00"
            className="h-11 w-full rounded-md border border-border bg-surface-2 px-3 font-mono outline-none focus:border-brand"
          />
          <div className="flex gap-2">
            <button type="submit" className="h-11 flex-1 rounded-md bg-brand text-sm font-semibold text-brand-ink">
              Salvar alvo
            </button>
            <button
              type="button"
              className="h-11 rounded-md border border-border px-4 text-sm"
              onClick={() => {
                if (editing) setTarget(editing, null);
                setEditing(null);
              }}
            >
              Limpar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
