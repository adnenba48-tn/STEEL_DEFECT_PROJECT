import { AlertTriangle, CheckCircle2, PlugZap } from "lucide-react";

interface StatusBadgeProps {
  variant: "connected" | "disconnected" | "warning";
  label: string;
}

export function StatusBadge({ variant, label }: StatusBadgeProps) {
  if (variant === "connected") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-200">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  if (variant === "warning") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-200">
        <AlertTriangle className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-600/80 bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-200">
      <PlugZap className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
