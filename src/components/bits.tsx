import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { brl, formatPct, usd } from "@/lib/format";
import type { Currency } from "@/lib/market";

export function Pct({ value, className }: { value: number; className?: string }) {
  const tone = value > 0 ? "text-up" : value < 0 ? "text-down" : "text-muted";
  return <span className={cn("font-mono tabular-nums", tone, className)}>{formatPct(value)}</span>;
}

export function Money({
  value,
  currency = "BRL",
  className,
}: {
  value: number;
  currency?: Currency;
  className?: string;
}) {
  if (!value) return <span className={cn("font-mono text-faint", className)}>—</span>;
  return <span className={cn("font-mono tabular-nums", className)}>{currency === "USD" ? usd(value) : brl(value)}</span>;
}

export function WeekChart({ values }: { values: number[] }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const w = 320;
  const h = 92;
  const coords = values.map((value, index) => {
    const x = (index / Math.max(values.length - 1, 1)) * w;
    const y = h - ((value - min) / span) * (h - 12) - 6;
    return [x, y] as const;
  });
  const line = coords.map((point, index) => `${index ? "L" : "M"}${point[0].toFixed(1)},${point[1].toFixed(1)}`).join(" ");
  const up = values[values.length - 1]! >= values[0]!;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-24 w-full" role="img" aria-label="Variação acumulada da lista">
      <path d={`${line} L${w},${h} L0,${h} Z`} className={up ? "fill-up/15" : "fill-down/15"} />
      <path d={line} fill="none" strokeWidth="2.4" className={up ? "stroke-up" : "stroke-down"} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button type="button" className="absolute inset-0 bg-bg/80" aria-label="Fechar" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-lg border border-border bg-surface p-5 sm:rounded-lg"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          <button type="button" onClick={onClose} className="grid size-11 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-fg" aria-label="Fechar janela">
            <X className="size-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
