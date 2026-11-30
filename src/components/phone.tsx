import { useState } from "react";
import { formatPct } from "@/lib/format";
import { getIndices } from "@/lib/market";
import type { Bubble } from "@/lib/feed";
import { priceOf } from "@/lib/feed";
import type { ChatLine } from "@/lib/store";

export function WhatsAppThread({
  bubbles,
  chat,
  connected,
  phone,
  onSend,
}: {
  bubbles: Bubble[];
  chat: ChatLine[];
  connected: boolean;
  phone: string | null;
  onSend: (text: string) => void;
}) {
  const [draft, setDraft] = useState("");
  return (
    <div className="overflow-hidden rounded-lg border border-border-2 bg-chat">
      <div className="flex items-center gap-3 border-b border-border bg-surface-2 px-3 py-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-sm font-extrabold text-brand-ink">P</span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">Pulso</p>
          <p className="truncate text-xs text-muted">{connected ? phone : "conecte para receber de verdade"}</p>
        </div>
        <span className="ml-auto flex items-center gap-1.5 text-xs text-faint">
          <span className="live-dot size-1.5 rounded-full bg-up" />
          online
        </span>
      </div>
      <div className="flex max-h-96 flex-col gap-2 overflow-y-auto px-3 py-3">
        {bubbles.map((bubble) => (
          <BubbleView key={bubble.id} bubble={bubble} />
        ))}
        {chat.map((line) => (
          <article
            key={line.id}
            className={
              line.from === "user"
                ? "ml-auto max-w-[90%] rounded-md rounded-tr-sm bg-brand/15 px-3 py-2"
                : "max-w-[95%] rounded-md rounded-tl-sm bg-surface-3 px-3 py-2"
            }
          >
            <p className="whitespace-pre-line text-sm leading-relaxed text-fg">{line.text}</p>
            <p className="mt-1 text-right font-mono text-xs text-faint">{line.time}</p>
          </article>
        ))}
      </div>
      <form
        className="flex gap-2 border-t border-border bg-surface-2 p-2"
        onSubmit={(event) => {
          event.preventDefault();
          const text = draft.trim();
          if (!text) return;
          onSend(text);
          setDraft("");
        }}
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Mensagem"
          aria-label="Mensagem para o Pulso"
          className="h-11 min-w-0 flex-1 rounded-full border border-border bg-chat px-4 text-sm outline-none focus:border-brand"
        />
        <button type="submit" className="h-11 shrink-0 rounded-full bg-brand px-4 text-sm font-semibold text-brand-ink">
          Enviar
        </button>
      </form>
    </div>
  );
}

function BubbleView({ bubble }: { bubble: Bubble }) {
  return (
    <article className="max-w-[98%] rounded-md rounded-tl-sm bg-surface-3 px-3 py-2.5">
      {bubble.kind === "welcome" ? <Welcome bubble={bubble} /> : null}
      {bubble.kind === "batch" ? <Batch bubble={bubble} /> : null}
      {bubble.kind === "move" ? <Move bubble={bubble} /> : null}
      {bubble.kind === "close" ? <Close bubble={bubble} /> : null}
      {bubble.kind === "note" ? (
        <>
          <p className="text-sm font-semibold">{bubble.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">{bubble.body}</p>
        </>
      ) : null}
      <p className="mt-1 text-right font-mono text-xs text-faint">{bubble.time}</p>
    </article>
  );
}

function Welcome({ bubble }: { bubble: Extract<Bubble, { kind: "welcome" }> }) {
  return (
    <div className="space-y-2 text-sm leading-relaxed">
      <p className="font-semibold">Oi {bubble.name}</p>
      <p>
        Seu plano <span className="font-semibold">{bubble.plan}</span> já está ativo.
      </p>
      <p className="text-muted">
        A partir de agora o Pulso vigia a sua lista: variação forte, fechamento, proventos e documentos chegam aqui.
      </p>
      <p className="font-semibold">Comece em 2 passos</p>
      <ol className="space-y-1 text-muted">
        <li>1. Monte a lista em Ativos.</li>
        <li>2. Mande Atualização aqui e veja a lista se mexer.</li>
      </ol>
      <p className="text-muted">Mande Comandos para ver o que dá para pedir. Sair pausa o aviso, não apaga a lista.</p>
    </div>
  );
}

function Batch({ bubble }: { bubble: Extract<Bubble, { kind: "batch" }> }) {
  const rows = bubble.rows.slice(0, 10);
  return (
    <div>
      <p className="text-sm font-semibold">Alertas de variação</p>
      <p className="text-xs italic text-muted">Ativos que ultrapassaram a porcentagem programada</p>
      <ul className="mt-2 space-y-1">
        {rows.map((row) => (
          <li key={row.ticker} className="flex items-center gap-2 font-mono text-xs">
            <span className={row.change >= 0 ? "size-2.5 shrink-0 rounded-full bg-up" : "size-2.5 shrink-0 rounded-full bg-down"} />
            <span className="w-16 text-fg">{row.ticker}</span>
            <span className={row.change >= 0 ? "w-16 text-up" : "w-16 text-down"}>{formatPct(row.change)}</span>
            <span className="text-fg">{priceOf(row)}</span>
          </li>
        ))}
      </ul>
      {bubble.rows.length > rows.length ? (
        <p className="mt-1 text-xs text-faint">e mais {bubble.rows.length - rows.length}</p>
      ) : null}
    </div>
  );
}

function Move({ bubble }: { bubble: Extract<Bubble, { kind: "move" }> }) {
  const up = bubble.asset.change >= 0;
  return (
    <div className="space-y-1 text-sm">
      <p className="font-semibold">{up ? "Alerta de Alta!" : "Alerta de Queda!"}</p>
      <p>
        O ativo <span className="font-semibold">{bubble.asset.ticker}</span> {up ? "subiu" : "caiu"}{" "}
        <span className={up ? "text-up" : "text-down"}>{formatPct(bubble.asset.change)}</span>
      </p>
      <p className="text-muted">
        Cotação atual: <span className="font-mono text-fg">{priceOf(bubble.asset)}</span>
      </p>
      <p className="text-muted">
        Variação: <span className={up ? "font-mono text-up" : "font-mono text-down"}>{formatPct(bubble.asset.change)}</span>
      </p>
    </div>
  );
}

function Close({ bubble }: { bubble: Extract<Bubble, { kind: "close" }> }) {
  const rows = bubble.rows.slice(0, 8);
  return (
    <div className="space-y-2 text-sm">
      <p className="text-xs font-semibold tracking-wide">FECHAMENTO DO MERCADO — {bubble.date}</p>
      <div>
        <p className="text-xs font-semibold text-muted">Índices</p>
        <ul className="mt-1 space-y-0.5 font-mono text-xs">
          {getIndices().map((item) => (
            <li key={item.id} className="flex justify-between gap-3">
              <span>{item.name}</span>
              <span className={item.change >= 0 ? "text-up" : "text-down"}>
                {item.value} {formatPct(item.change)}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="text-xs font-semibold text-muted">Lista de acompanhamento</p>
        <ul className="mt-1 space-y-0.5">
          {rows.map((row) => (
            <li key={row.ticker} className="flex items-center gap-2 font-mono text-xs">
              <span className={row.change >= 0 ? "size-2 shrink-0 rounded-full bg-up" : "size-2 shrink-0 rounded-full bg-down"} />
              <span className={row.change >= 0 ? "text-up" : "text-down"}>{formatPct(row.change)}</span>
              <span>{row.ticker}</span>
              <span className="text-muted">{priceOf(row)}</span>
            </li>
          ))}
        </ul>
        {bubble.rows.length > rows.length ? <p className="mt-1 text-xs text-brand">Ler mais na lista de ativos</p> : null}
      </div>
    </div>
  );
}
