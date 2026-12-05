import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  badgeText?: string;
  action?: ReactNode;
  children?: ReactNode;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  badgeText,
  action,
  children,
}: EmptyStateProps) {
  return (
    <div className="glass-panel flex flex-col items-center justify-center rounded-2xl border-dashed border-slate-700/80 px-6 py-10 text-center">
      <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-500/10 text-cyan-300">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      {badgeText ? (
        <span className="mb-2 inline-flex items-center rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 font-mono text-xs font-medium text-amber-200">
          {badgeText}
        </span>
      ) : null}
      <h2
        className="text-lg font-semibold text-slate-100"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {title}
      </h2>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-300">
        {description}
      </p>
      {children ? <div className="mt-5 w-full max-w-xl">{children}</div> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
