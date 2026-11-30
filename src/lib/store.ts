import { create } from "zustand";
import { persist } from "zustand/middleware";
import { quoteLine } from "@/lib/feed";
import { PORTFOLIO, resolveAsset } from "@/lib/market";
import { DEFAULT_PREFS, planById, type PlanId, type PrefKey } from "@/lib/plans";

export type ChatLine = { id: string; from: "user" | "bot"; text: string; time: string };

type Gate = { title: string; body: string } | null;

type PulsoState = {
  name: string;
  plan: PlanId;
  follows: string[];
  targets: Record<string, number>;
  prefs: Record<PrefKey, boolean>;
  variationPct: number;
  whatsapp: string | null;
  waToken: string;
  waPhoneNumberId: string;
  chat: ChatLine[];
  gate: Gate;
  waOpen: boolean;
  setName: (name: string) => void;
  setPlan: (plan: PlanId) => void;
  addFollow: (ticker: string) => "ok" | "dup" | "limit" | "invalid";
  removeFollow: (ticker: string) => void;
  setTarget: (ticker: string, price: number | null) => void;
  setPref: (key: PrefKey, value: boolean) => void;
  setVariationPct: (value: number) => void;
  connectWhatsapp: (phone: string) => void;
  disconnectWhatsapp: () => void;
  setWaToken: (value: string) => void;
  setWaPhoneNumberId: (value: string) => void;
  sendCommand: (text: string) => void;
  openGate: (title: string, body: string) => void;
  closeGate: () => void;
  openWa: () => void;
  closeWa: () => void;
  resetDemo: () => void;
};

const initial = {
  name: "Wilton",
  plan: "private" as PlanId,
  follows: PORTFOLIO,
  targets: { XPBR31: 100 } as Record<string, number>,
  prefs: { ...DEFAULT_PREFS },
  variationPct: 2,
  whatsapp: "+55 62 99975-5774" as string | null,
  waToken: "",
  waPhoneNumberId: "",
  chat: [] as ChatLine[],
  gate: null as Gate,
  waOpen: false,
};

function nowTime() {
  return new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function botReply(text: string, state: PulsoState): string {
  const raw = text.trim();
  const lower = raw.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
  if (!lower) return "Manda um comando. Experimente Atualização.";
  if (["comandos", "ajuda", "help", "menu"].includes(lower)) {
    return "Sei responder: Atualização, Carteira, Preço XPBR31, Adicionar PETR4, Remover PETR4, Alvo XPBR31 100, Sair.";
  }
  if (lower === "sair") return "Se quiser pausar, desconecte o WhatsApp no painel. A lista continua salva neste aparelho.";
  if (["atualizacao", "atualização", "atualiza", "magic", "magica"].includes(lower) || lower.startsWith("atualiz")) {
    const hot = state.follows
      .map(resolveAsset)
      .filter((asset) => Math.abs(asset.change) >= state.variationPct && asset.price > 0)
      .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
      .slice(0, 6);
    if (hot.length === 0) return `Nenhum ativo passou de ${state.variationPct.toLocaleString("pt-BR")}% agora.`;
    return hot.map((asset) => `${asset.ticker} ${asset.change > 0 ? "+" : ""}${asset.change.toFixed(2).replace(".", ",")}%`).join("\n");
  }
  if (["carteira", "lista", "ativos"].includes(lower)) {
    if (state.follows.length === 0) return "Sua lista está vazia. Manda Adicionar PETR4.";
    return state.follows.map((ticker) => quoteLine(ticker)).slice(0, 8).join("\n");
  }
  const add = lower.match(/^(adicionar|add)\s+([a-z0-9.]{2,12})$/);
  if (add?.[2]) {
    const result = state.addFollow(add[2]);
    if (result === "ok") return `${add[2].toUpperCase()} entrou na lista.`;
    if (result === "dup") return `${add[2].toUpperCase()} já está na lista.`;
    if (result === "limit") return `Lista cheia no plano ${planById(state.plan).name}.`;
    return "Não reconheci o código.";
  }
  const rem = lower.match(/^(remover|remove)\s+([a-z0-9.]{2,12})$/);
  if (rem?.[2]) {
    const symbol = rem[2].toUpperCase();
    if (!state.follows.includes(symbol)) return `${symbol} não está na lista.`;
    state.removeFollow(symbol);
    return `${symbol} saiu da lista.`;
  }
  const target = lower.match(/^(alvo|target)\s+([a-z0-9.]{2,12})\s+([0-9]+(?:[.,][0-9]+)?)$/);
  if (target?.[2] && target[3]) {
    const symbol = target[2].toUpperCase();
    const price = Number(target[3].replace(",", "."));
    if (!state.follows.includes(symbol)) return `Primeiro adicione ${symbol}.`;
    state.setTarget(symbol, price);
    return `Alvo de ${symbol} marcado em ${price.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}.`;
  }
  const quote = lower.match(/^(preco|preço|cotacao|cotação)\s+([a-z0-9.]{2,12})$/);
  if (quote?.[2]) return quoteLine(quote[2].toUpperCase());
  return "Não entendi. Manda Comandos para ver o que eu sei fazer.";
}

export const usePulso = create<PulsoState>()(
  persist(
    (set, get) => ({
      ...initial,
      follows: [...PORTFOLIO],
      setName: (name) => set({ name: name.slice(0, 40) }),
      setPlan: (plan) => set({ plan }),
      addFollow: (ticker) => {
        const symbol = ticker.trim().toUpperCase().replace(/\s+/g, "");
        if (!/^[A-Z0-9.]{2,12}$/.test(symbol)) return "invalid";
        if (get().follows.includes(symbol)) return "dup";
        if (get().follows.length >= planById(get().plan).cap) return "limit";
        set({ follows: [symbol, ...get().follows] });
        return "ok";
      },
      removeFollow: (ticker) =>
        set({
          follows: get().follows.filter((item) => item !== ticker),
          targets: Object.fromEntries(Object.entries(get().targets).filter(([key]) => key !== ticker)),
        }),
      setTarget: (ticker, price) => {
        const next = { ...get().targets };
        if (price == null) delete next[ticker];
        else next[ticker] = price;
        set({ targets: next });
      },
      setPref: (key, value) => set({ prefs: { ...get().prefs, [key]: value } }),
      setVariationPct: (value) => set({ variationPct: value }),
      connectWhatsapp: (phone) => set({ whatsapp: phone, waOpen: false }),
      disconnectWhatsapp: () => set({ whatsapp: null }),
      setWaToken: (value) => set({ waToken: value.trim().slice(0, 400) }),
      setWaPhoneNumberId: (value) => set({ waPhoneNumberId: value.replace(/\D/g, "").slice(0, 20) }),
      sendCommand: (text) => {
        const time = nowTime();
        const reply = botReply(text, get());
        set({
          chat: [
            ...get().chat,
            { id: `u-${Date.now()}`, from: "user" as const, text: text.trim(), time },
            { id: `b-${Date.now() + 1}`, from: "bot" as const, text: reply, time },
          ].slice(-12),
        });
      },
      openGate: (title, body) => set({ gate: { title, body } }),
      closeGate: () => set({ gate: null }),
      openWa: () => set({ waOpen: true }),
      closeWa: () => set({ waOpen: false }),
      resetDemo: () =>
        set({
          ...initial,
          prefs: { ...DEFAULT_PREFS },
          follows: [...PORTFOLIO],
          targets: { XPBR31: 100 },
          whatsapp: get().whatsapp,
          waToken: get().waToken,
          waPhoneNumberId: get().waPhoneNumberId,
          chat: [],
        }),
    }),
    {
      name: "pulso-v1",
      skipHydration: true,
      partialize: (state) => ({
        name: state.name,
        plan: state.plan,
        follows: state.follows,
        targets: state.targets,
        prefs: state.prefs,
        variationPct: state.variationPct,
        whatsapp: state.whatsapp,
        waToken: state.waToken,
        waPhoneNumberId: state.waPhoneNumberId,
        chat: state.chat,
      }),
    },
  ),
);
