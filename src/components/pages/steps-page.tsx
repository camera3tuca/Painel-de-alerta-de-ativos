import { Link } from "@tanstack/react-router";

const STEPS = [
  { t: "08:55", title: "Documento", body: "Sai um fato relevante. Você recebe o resumo, não as quarenta páginas." },
  { t: "10:18", title: "Variação", body: "Quem passou do gatilho entra no lote: bolinha verde ou vermelha, código, porcentagem e preço." },
  { t: "16:54", title: "Alta isolada", body: "O movimento mais forte também chega sozinho: ativo, cotação e variação." },
  { t: "19:30", title: "Fechamento", body: "Índices, dólar, bitcoin e a lista inteira, da maior alta para a maior queda." },
];

const COMMANDS = [
  ["Atualização", "o lote de quem passou do gatilho"],
  ["Carteira", "a lista com a cotação de agora"],
  ["Preço XPBR31", "um ativo só"],
  ["Adicionar PETR4", "inclui sem abrir o painel"],
  ["Remover PETR4", "tira da lista"],
  ["Alvo XPBR31 100", "marca o preço-alvo"],
  ["Comandos", "esta lista"],
];

export function StepsPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <header>
        <p className="text-xs uppercase tracking-widest text-faint">Como funciona</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Seus investimentos te chamam no WhatsApp.</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          O Pulso não pede para você abrir a corretora. A lista que você monta vira mensagem: variação, fechamento e, no Private, alvo.
        </p>
      </header>

      <ol className="space-y-3">
        {STEPS.map((step, index) => (
          <li key={step.t} className="grid grid-cols-[4.5rem_1fr] gap-3">
            <div className="text-right">
              <p className="font-mono text-xs text-brand">{step.t}</p>
              <p className="text-xs text-faint">0{index + 1}</p>
            </div>
            <div className="rounded-lg border border-border bg-surface px-4 py-3">
              <p className="text-sm font-semibold">{step.title}</p>
              <p className="mt-1 text-sm text-muted">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <section>
        <h2 className="text-lg font-semibold">Comandos na conversa</h2>
        <ul className="mt-3 overflow-hidden rounded-lg border border-border">
          {COMMANDS.map(([cmd, detail]) => (
            <li key={cmd} className="flex flex-col gap-0.5 border-t border-border px-4 py-3 first:border-t-0 sm:flex-row sm:items-center sm:justify-between">
              <span className="font-mono text-sm text-brand">{cmd}</span>
              <span className="text-sm text-muted">{detail}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Link to="/ativos" className="inline-flex h-11 items-center justify-center rounded-md bg-brand px-4 text-sm font-semibold text-brand-ink">
          Montar a lista
        </Link>
        <Link to="/home" className="inline-flex h-11 items-center justify-center rounded-md border border-border px-4 text-sm">
          Ver a conversa
        </Link>
      </div>
    </div>
  );
}
