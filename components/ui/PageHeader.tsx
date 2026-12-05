import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
  badge?: ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  badge,
}: PageHeaderProps) {
  return (
    <div className="glass-panel relative overflow-hidden rounded-2xl p-6 sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-cyan-500/10 blur-3xl"
      />
      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl space-y-2.5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs font-semibold tracking-[0.18em] text-cyan-300 uppercase">
              {eyebrow}
            </span>
            {badge}
          </div>
          <h1
            className="fluid-page-title font-bold text-slate-50"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {description}
          </p>
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-3">{actions}</div>
        ) : null}
      </div>
    </div>
  );
}
