import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Minus } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { brl } from "@/lib/format";
import { PLANS, PREF_DEFS, allows, type PlanId } from "@/lib/plans";
import { usePulso } from "@/lib/store";

const FAQ = [
  {
    q: "O WhatsApp recebe mensagem de verdade?",
    a: "Nesta demonstração, não. A conversa ao lado é uma prévia no seu aparelho, com o número que você informou.",
  },
  {
    q: "Posso trocar de plano agora?",
    a: "Sim. Ativar um plano aqui só muda o que a demonstração libera: tamanho da lista e tipos de alerta.",
  },
  {
    q: "O que acontece se a lista passar do limite?",
    a: "Os ativos continuam salvos, mas não dá para adicionar outro até remover um ou subir de plano.",
  },
];

export function PlansPage() {
  const plan = usePulso((state) => state.plan);
  const setPlan = usePulso((state) => state.setPlan);
  const [annual, setAnnual] = useState(true);

  return (
    <div className="space-y-8">
      <header className="max-w-2xl">
        <p className="text-xs uppercase tracking-widest text-faint">Planos</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">O mercado se mexe o dia inteiro.</h1>
        <p className="mt-2 text-sm text-muted">Escolha até onde o Pulso te acompanha. O plano Private é o que libera preço-alvo, extremos e o resumo semanal.</p>
        <div className="mt-4 inline-flex rounded-full border border-border bg-surface p-1">
          <button type="button" onClick={() => setAnnual(false)} className={cn("h-9 rounded-full px-4 text-sm", annual ? "text-muted" : "bg-surface-3 text-fg")}>
            Mensal
          </button>
          <button type="button" onClick={() => setAnnual(true)} className={cn("h-9 rounded-full px-4 text-sm", annual ? "bg-brand text-brand-ink" : "text-muted")}>
            Anual
          </button>
        </div>
      </header>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {PLANS.map((item) => {
          const price = annual ? item.annual : item.monthly;
          const current = plan === item.id;
          return (
            <article key={item.id} className={cn("flex flex-col rounded-lg border bg-surface p-4", current ? "border-brand" : "border-border")}>
              <p className="text-sm font-semibold">{item.name}</p>
              <p className="mt-1 min-h-10 text-sm text-muted">{item.audience}</p>
              <p className="mt-4 font-mono text-3xl font-semibold">{price === 0 ? "R$ 0" : brl(price)}</p>
              <p className="text-xs text-faint">{price === 0 ? "sempre" : annual ? "por mês no anual" : "por mês"}</p>
              <ul className="mt-4 flex-1 space-y-2 text-sm text-muted">
                {item.points.map((point) => (
                  <li key={point} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand" />
                    {point}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                disabled={current}
                onClick={() => {
                  setPlan(item.id);
                  toast.success(`Plano ${item.name} ativado nesta demonstração`);
                }}
                className={cn(
                  "mt-5 h-11 rounded-md text-sm font-semibold",
                  current ? "bg-surface-3 text-muted" : "bg-brand text-brand-ink",
                )}
              >
                {current ? "Plano atual" : "Ativar"}
              </button>
            </article>
          );
        })}
      </div>

      <section className="min-w-0 overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-xl text-left text-sm">
          <thead className="bg-surface-2 text-xs uppercase tracking-wide text-faint">
            <tr>
              <th className="px-4 py-3 font-medium">Alerta</th>
              {PLANS.map((item) => (
                <th key={item.id} className="px-3 py-3 font-medium">{item.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-border">
              <td className="px-4 py-3">Ativos na lista</td>
              {PLANS.map((item) => (
                <td key={item.id} className="px-3 py-3 font-mono">{item.cap}</td>
              ))}
            </tr>
            {PREF_DEFS.map((pref) => (
              <tr key={pref.key} className="border-t border-border">
                <td className="px-4 py-3">{pref.label}</td>
                {PLANS.map((item) => (
                  <td key={item.id} className="px-3 py-3">
                    {allows(item.id as PlanId, pref.min) ? <Check className="size-4 text-brand" /> : <Minus className="size-4 text-faint" />}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="space-y-2">
        {FAQ.map((item) => (
          <details key={item.q} className="rounded-lg border border-border bg-surface px-4 py-3">
            <summary className="cursor-pointer text-sm font-medium">{item.q}</summary>
            <p className="mt-2 text-sm text-muted">{item.a}</p>
          </details>
        ))}
      </section>

      <p className="text-sm text-muted">
        Quer ver a conversa com o plano novo? Volte para o <Link to="/home" className="text-brand">início</Link>.
      </p>
    </div>
  );
}
