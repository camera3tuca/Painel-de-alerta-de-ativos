import { toast } from "sonner";
import { Lock } from "lucide-react";
import { allows, planById, PREF_DEFS, type PrefKey } from "@/lib/plans";
import { usePulso } from "@/lib/store";

export function ConfigPage() {
  const prefs = usePulso((state) => state.prefs);
  const plan = usePulso((state) => state.plan);
  const setPref = usePulso((state) => state.setPref);
  const variationPct = usePulso((state) => state.variationPct);
  const setVariationPct = usePulso((state) => state.setVariationPct);
  const name = usePulso((state) => state.name);
  const setName = usePulso((state) => state.setName);
  const openGate = usePulso((state) => state.openGate);
  const resetDemo = usePulso((state) => state.resetDemo);
  const current = planById(plan);

  function toggle(key: PrefKey, min: (typeof PREF_DEFS)[number]["min"], label: string) {
    if (!allows(plan, min)) {
      openGate(
        `${label} começa no ${planById(min).name}`,
        `No plano ${current.name} esse aviso fica de fora. Troque de plano para receber essa mensagem no WhatsApp.`,
      );
      return;
    }
    setPref(key, !prefs[key]);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <header>
        <p className="text-xs uppercase tracking-widest text-faint">O que chega na conversa</p>
        <h1 className="text-2xl font-semibold tracking-tight">Alertas</h1>
        <p className="mt-1 text-sm text-muted">Plano atual: {current.name}. O gatilho de variação vale para o lote do WhatsApp.</p>
      </header>

      <label className="block rounded-lg border border-border bg-surface p-4">
        <span className="text-sm text-muted">Como te chamamos</span>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-2 h-11 w-full rounded-md border border-border bg-surface-2 px-3 text-sm outline-none focus:border-brand"
        />
      </label>

      <section className="rounded-lg border border-border bg-surface p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">Gatilho de variação</h2>
            <p className="text-sm text-muted">Entra no lote quem passar de {variationPct.toLocaleString("pt-BR")}%</p>
          </div>
          <span className="font-mono text-lg text-brand">{variationPct.toLocaleString("pt-BR")}%</span>
        </div>
        <input
          type="range"
          min={0.5}
          max={8}
          step={0.5}
          value={variationPct}
          onChange={(event) => setVariationPct(Number(event.target.value))}
          className="mt-4 w-full accent-brand"
          aria-label="Porcentagem do alerta de variação"
        />
      </section>

      <ul className="overflow-hidden rounded-lg border border-border">
        {PREF_DEFS.map((pref) => {
          const unlocked = allows(plan, pref.min);
          const on = Boolean(prefs[pref.key]) && unlocked;
          return (
            <li key={pref.key} className="flex items-center gap-3 border-t border-border px-4 py-4 first:border-t-0">
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  {pref.label}
                  {unlocked ? null : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs font-medium text-faint">
                      <Lock className="size-3" />
                      {planById(pref.min).name}
                    </span>
                  )}
                </p>
                <p className="mt-1 text-sm text-muted">{pref.detail}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-label={pref.label}
                onClick={() => toggle(pref.key, pref.min, pref.label)}
                className={on ? "relative h-7 w-12 shrink-0 rounded-full bg-brand" : "relative h-7 w-12 shrink-0 rounded-full bg-surface-3"}
              >
                <span className={on ? "absolute top-0.5 left-0.5 size-6 translate-x-5 rounded-full bg-brand-ink" : "absolute top-0.5 left-0.5 size-6 rounded-full bg-fg"} />
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        className="text-sm text-faint underline"
        onClick={() => {
          resetDemo();
          toast("Demonstração restaurada");
        }}
      >
        Restaurar a lista de exemplo
      </button>
    </div>
  );
}
