import { useState } from "react";
import { toast } from "sonner";
import { Lock } from "lucide-react";
import { alertMessage } from "@/lib/feed";
import { allows, planById, PREF_DEFS, type PrefKey } from "@/lib/plans";
import { usePulso } from "@/lib/store";
import { sendWhatsapp } from "@/lib/whatsapp";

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
  const whatsapp = usePulso((state) => state.whatsapp);
  const waToken = usePulso((state) => state.waToken);
  const setWaToken = usePulso((state) => state.setWaToken);
  const waPhoneNumberId = usePulso((state) => state.waPhoneNumberId);
  const setWaPhoneNumberId = usePulso((state) => state.setWaPhoneNumberId);
  const follows = usePulso((state) => state.follows);
  const current = planById(plan);
  const [sending, setSending] = useState(false);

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

  async function sendNow() {
    if (!whatsapp) {
      toast.error("Conecte o celular no botão do WhatsApp.");
      return;
    }
    if (!waToken || !waPhoneNumberId) {
      toast.error("Preencha o token e o Phone number ID.");
      return;
    }
    setSending(true);
    try {
      const result = await sendWhatsapp({
        data: {
          phone: whatsapp,
          token: waToken,
          phoneNumberId: waPhoneNumberId,
          text: alertMessage({ name, follows, variationPct }),
        },
      });
      if (result.ok) toast.success("Mensagem aceita pelo WhatsApp.");
      else toast.error(result.detail || "A API do WhatsApp recusou o envio.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Falha ao enviar.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <header>
        <p className="text-xs uppercase tracking-widest text-faint">O que chega na conversa</p>
        <h1 className="text-2xl font-semibold tracking-tight">Alertas</h1>
        <p className="mt-1 text-sm text-muted">Plano atual: {current.name}. O envio real usa a API oficial do WhatsApp.</p>
      </header>

      <label className="block rounded-lg border border-border bg-surface p-4">
        <span className="text-sm text-muted">Como te chamamos</span>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-2 h-11 w-full rounded-md border border-border bg-surface-2 px-3 text-sm outline-none focus:border-brand"
        />
      </label>

      <section className="space-y-3 rounded-lg border border-border bg-surface p-4">
        <div>
          <h2 className="text-sm font-semibold">Envio real</h2>
          <p className="mt-1 text-sm text-muted">
            No painel da Meta, em WhatsApp → API Setup, copie o token temporário e o Phone number ID. Inclua{" "}
            {whatsapp ?? "o seu celular"} como destinatário de teste. O alerta sai para esse número.
          </p>
        </div>
        <label className="block text-sm">
          <span className="mb-1.5 block text-muted">Phone number ID</span>
          <input
            value={waPhoneNumberId}
            onChange={(event) => setWaPhoneNumberId(event.target.value)}
            inputMode="numeric"
            autoComplete="off"
            placeholder="123456789012345"
            className="h-11 w-full rounded-md border border-border bg-surface-2 px-3 font-mono text-sm outline-none focus:border-brand"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block text-muted">Token da API</span>
          <input
            value={waToken}
            onChange={(event) => setWaToken(event.target.value)}
            type="password"
            autoComplete="off"
            placeholder="EAA..."
            className="h-11 w-full rounded-md border border-border bg-surface-2 px-3 font-mono text-sm outline-none focus:border-brand"
          />
        </label>
        <button
          type="button"
          disabled={sending}
          onClick={() => void sendNow()}
          className="h-11 rounded-md bg-brand px-4 text-sm font-semibold text-brand-ink disabled:opacity-60"
        >
          {sending ? "Enviando…" : "Enviar alerta agora"}
        </button>
      </section>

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
