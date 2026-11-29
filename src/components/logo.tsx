import { cn } from "@/lib/cn";

export function Logo({ className, mark = true }: { className?: string; mark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-fg", className)}>
      {mark ? (
        <svg viewBox="0 0 24 24" className="size-6 text-brand" aria-hidden="true">
          <path
            d="M3 13h3.2l1.8-4.5 2.6 8 2.2-5.2H21"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : null}
      <span className="text-lg font-extrabold tracking-tight">
        pul<span className="text-brand">so</span>
      </span>
    </span>
  );
}
