import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: string;
  note?: string;
  icon: LucideIcon;
  accent?: "cyan" | "blue" | "slate" | "amber";
}

const ACCENT_MAP: Record<NonNullable<MetricCardProps["accent"]>, string> = {
  cyan: "text-cyan-300 bg-cyan-500/10 border-cyan-400/25",
  blue: "text-blue-300 bg-blue-500/10 border-blue-400/25",
  slate: "text-slate-300 bg-slate-500/10 border-slate-400/25",
  amber: "text-amber-300 bg-amber-500/10 border-amber-400/25",
};

export function MetricCard({
  label,
  value,
  note,
  icon: Icon,
  accent = "cyan",
}: MetricCardProps) {
  return (
    <div className="glass-panel flex min-h-32 flex-col justify-between rounded-xl p-5 transition-colors hover:border-cyan-400/35">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
          {label}
        </span>
        <span
          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${ACCENT_MAP[accent]}`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <div className="mt-3">
        <div
          className="text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {value}
        </div>
        {note ? (
          <p className="mt-1 text-xs text-slate-400">{note}</p>
        ) : null}
      </div>
    </div>
  );
}
