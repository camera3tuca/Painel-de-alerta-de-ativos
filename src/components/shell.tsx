import { useEffect, useState } from "react";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { Bell, ChartLine, Compass, CreditCard, House, MessageCircle } from "lucide-react";
import { toast, Toaster } from "sonner";
import { Logo } from "@/components/logo";
import { Modal } from "@/components/bits";
import { cn } from "@/lib/cn";
import { planById } from "@/lib/plans";
import { useMarketFeed } from "@/lib/quotes";
import { usePulso } from "@/lib/store";

const NAV = [
  { to: "/home", label: "Início", icon: House },
  { to: "/ativos", label: "Ativos", icon: ChartLine },
  { to: "/configuracao", label: "Alertas", icon: Bell },
  { to: "/planos", label: "Planos", icon: CreditCard },
  { to: "/como-funciona", label: "Como funciona", icon: Compass },
] as const;

function activePath(path: string, to: string) {
  if (to === "/home") return path === "/" || path === "/home";
  return path === to;
}

export function Shell() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const plan = usePulso((state) => state.plan);
  const whatsapp = usePulso((state) => state.whatsapp);
  const gate = usePulso((state) => state.gate);
  const closeGate = usePulso((state) => state.closeGate);
  const waOpen = usePulso((state) => state.waOpen);
  const openWa = usePulso((state) => state.openWa);
  const closeWa = usePulso((state) => state.closeWa);
  const connectWhatsapp = usePulso((state) => state.connectWhatsapp);
  useMarketFeed();
  const current = planById(plan);

  useEffect(() => {
    void usePulso.persist.rehydrate();
  }, []);

  return (
    <div className="min-h-screen bg-bg text-fg">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-border bg-surface md:flex">
        <div className="px-5 py-5">
          <Logo />
          <p className="mt-1 pl-8 text-xs text-faint">alertas no WhatsApp</p>
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-3">
          {NAV.map((item) => {
            const on = activePath(pathname, item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium",
                  on ? "bg-brand/15 text-brand" : "text-muted hover:bg-surface-2 hover:text-fg",
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-3 border-t border-border p-4">
          <button
            type="button"
            onClick={openWa}
            className="flex w-full items-center gap-2 rounded-md border border-border bg-surface-2 px-3 py-2 text-left text-sm"
          >
            <MessageCircle className="size-4 text-brand" />
            <span className="min-w-0">
              <span className="block font-medium">{whatsapp ? "WhatsApp ligado" : "Conectar WhatsApp"}</span>
              <span className="block truncate text-xs text-faint">{whatsapp ?? "demonstração local"}</span>
            </span>
          </button>
          <p className="px-1 text-xs text-faint">
            Plano {current.name} · {current.cap} ativos
          </p>
          <div className="flex gap-3 px-1 text-xs text-faint">
            <Link to="/termos" className="hover:text-fg">
              Termos
            </Link>
            <Link to="/politica" className="hover:text-fg">
              Privacidade
            </Link>
          </div>
        </div>
      </aside>

      <div className="md:pl-60">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-bg/90 px-4 py-3 backdrop-blur md:hidden">
          <Logo />
          <button type="button" onClick={openWa} className="grid size-11 place-items-center rounded-md text-brand" aria-label="WhatsApp">
            <MessageCircle className="size-5" />
          </button>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-5 md:px-8 md:pb-12 md:pt-8">
          <Outlet />
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-border bg-surface md:hidden">
        {NAV.slice(0, 4).map((item) => {
          const on = activePath(pathname, item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium",
                on ? "text-brand" : "text-faint",
              )}
            >
              <Icon className="size-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <Modal open={gate != null} title={gate?.title ?? ""} onClose={closeGate}>
        <p className="text-sm leading-relaxed text-muted">{gate?.body}</p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <Link
            to="/planos"
            onClick={closeGate}
            className="inline-flex h-11 items-center justify-center rounded-md bg-brand px-4 text-sm font-semibold text-brand-ink"
          >
            Ver planos
          </Link>
          <button type="button" onClick={closeGate} className="inline-flex h-11 items-center justify-center rounded-md px-4 text-sm text-muted">
            Agora não
          </button>
        </div>
      </Modal>

      <ConnectModal
        open={waOpen}
        phone={whatsapp}
        onClose={closeWa}
        onConnect={(value) => {
          connectWhatsapp(value);
          toast.success("WhatsApp conectado nesta demonstração");
        }}
      />
      <Toaster theme="dark" position="top-center" />
    </div>
  );
}

function ConnectModal({
  open,
  phone,
  onClose,
  onConnect,
}: {
  open: boolean;
  phone: string | null;
  onClose: () => void;
  onConnect: (phone: string) => void;
}) {
  const disconnect = usePulso((state) => state.disconnectWhatsapp);
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [draft, setDraft] = useState("62 99975-5774");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      setStep("phone");
      setCode("");
      setError("");
    }
  }, [open]);

  return (
    <Modal open={open} title={phone ? "WhatsApp" : "Conectar WhatsApp"} onClose={onClose}>
      {phone ? (
        <div className="space-y-4">
          <p className="text-sm text-muted">
            A prévia usa <span className="font-mono text-fg">{phone}</span>. Nenhuma mensagem sai deste aparelho.
          </p>
          <button
            type="button"
            className="h-11 rounded-md border border-border px-4 text-sm"
            onClick={() => {
              disconnect();
              toast("WhatsApp desconectado");
              onClose();
            }}
          >
            Desconectar
          </button>
        </div>
      ) : step === "phone" ? (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            const digits = draft.replace(/\D/g, "");
            if (digits.length < 10) {
              setError("Informe o DDD e o número.");
              return;
            }
            setError("");
            setStep("code");
          }}
        >
          <p className="text-sm leading-relaxed text-muted">O número fica só nesta demonstração. Nenhum SMS é enviado.</p>
          <label className="block text-sm">
            <span className="mb-1.5 block text-muted">Celular</span>
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              inputMode="tel"
              placeholder="62 99975-5774"
              className="h-11 w-full rounded-md border border-border bg-surface-2 px-3 font-mono text-sm outline-none focus:border-brand"
            />
          </label>
          {error ? <p className="text-sm text-down">{error}</p> : null}
          <button type="submit" className="h-11 w-full rounded-md bg-brand text-sm font-semibold text-brand-ink">
            Receber código
          </button>
        </form>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (code.trim() !== "2468") {
              setError("Código incorreto. Na demonstração use 2468.");
              return;
            }
            onConnect(`+55 ${draft.trim()}`);
          }}
        >
          <p className="text-sm leading-relaxed text-muted">
            Demonstração: o código é <span className="font-mono text-fg">2468</span>.
          </p>
          <input
            value={code}
            onChange={(event) => setCode(event.target.value)}
            inputMode="numeric"
            placeholder="2468"
            className="h-11 w-full rounded-md border border-border bg-surface-2 px-3 text-center font-mono text-lg tracking-widest outline-none focus:border-brand"
          />
          {error ? <p className="text-sm text-down">{error}</p> : null}
          <button type="submit" className="h-11 w-full rounded-md bg-brand text-sm font-semibold text-brand-ink">
            Confirmar
          </button>
        </form>
      )}
    </Modal>
  );
}
