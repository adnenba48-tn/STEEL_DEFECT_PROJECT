"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Activity,
  BarChart3,
  Cpu,
  Database,
  Grid2x2,
  Info,
  LayoutDashboard,
  Menu,
  ScanSearch,
  X,
} from "lucide-react";
import { getAiApiBaseUrl } from "@/lib/ai-client";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  description: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Overview",
    icon: LayoutDashboard,
    description: "Platform summary & workflow",
  },
  {
    href: "/inspect",
    label: "AI Inspection",
    icon: ScanSearch,
    description: "Upload & inspect steel surfaces",
  },
  {
    href: "/live-demo",
    label: "Live AI Demo",
    icon: Activity,
    description: "Run CNN, SVM & KNN inference",
  },
  {
    href: "/classes",
    label: "Defect Classes",
    icon: Grid2x2,
    description: "10 GC10-DET defect taxonomy",
  },
  {
    href: "/dataset",
    label: "Dataset Explorer",
    icon: Database,
    description: "Splits & class distribution",
  },
  {
    href: "/performance",
    label: "Model Performance",
    icon: BarChart3,
    description: "Evaluation metrics & curves",
  },
  {
    href: "/about",
    label: "About Project",
    icon: Info,
    description: "Architecture & FastAPI contract",
  },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const apiConfigured = Boolean(getAiApiBaseUrl());

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const activeItem =
    NAV_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    ) ?? NAV_ITEMS[0];

  const renderNavLinks = () => (
    <ul className="space-y-1.5" role="list">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`group flex min-h-11 items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-all active:scale-[0.99] ${
                isActive
                  ? "border-cyan-400/40 bg-cyan-500/12 text-cyan-200 shadow-[0_0_24px_rgba(34,211,238,0.12)]"
                  : "border-transparent text-slate-300 hover:border-slate-700/80 hover:bg-slate-800/60 hover:text-slate-50"
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive
                    ? "text-cyan-300"
                    : "text-slate-400 group-hover:text-cyan-300"
                }`}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-800/90 lg:bg-[#090e17]/95">
        <div className="flex h-full flex-col justify-between p-5">
          <div>
            <Link
              href="/"
              className="flex items-center gap-3 rounded-xl p-1.5 transition-opacity hover:opacity-90"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/20 to-blue-600/25 text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.18)]">
                <Cpu className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span
                  className="block text-base font-bold tracking-wider text-slate-50"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  STEEL<span className="text-cyan-300">VISION</span> AI
                </span>
                <span className="block truncate text-[11px] font-medium text-slate-400">
                  Surface Defect Intelligence
                </span>
              </span>
            </Link>

            <div className="mt-6">
              <p className="mb-2.5 px-3 font-mono text-[11px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
                Navigation
              </p>
              <nav aria-label="Primary">{renderNavLinks()}</nav>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                Inference API
              </span>
              <Activity className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
            </div>
            <StatusBadge
              variant={apiConfigured ? "connected" : "disconnected"}
              label={apiConfigured ? "API Endpoint Set" : "Model Not Connected"}
            />
            <p className="text-xs leading-relaxed text-slate-400">
              {apiConfigured
                ? "FastAPI inference endpoint configured via environment variable."
                : "Frontend running in standalone mode. Connect FastAPI in .env.local."}
            </p>
            <Link
              href="/inspect"
              className="inline-flex min-h-9 w-full items-center justify-center rounded-lg border border-cyan-400/35 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/20"
            >
              Open Inspection Studio
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#080c14]/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation-drawer"
                aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/90 text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-200 lg:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>

              <div className="flex items-center gap-2 lg:hidden">
                <Cpu className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                <span
                  className="text-sm font-bold tracking-wider text-slate-100"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  STEEL<span className="text-cyan-300">VISION</span> AI
                </span>
              </div>

              <div className="hidden items-center gap-2 text-sm lg:flex">
                <span className="font-mono text-xs text-slate-400">GC10-DET</span>
                <span className="text-slate-600" aria-hidden="true">
                  /
                </span>
                <span className="font-medium text-slate-100">
                  {activeItem.label}
                </span>
                <span className="hidden text-xs text-slate-400 xl:inline">
                  — {activeItem.description}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:block">
                <StatusBadge
                  variant={apiConfigured ? "connected" : "disconnected"}
                  label={apiConfigured ? "FastAPI Configured" : "Awaiting AI Backend"}
                />
              </div>
              <Link
                href="/inspect"
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.22)] transition-all hover:brightness-110 active:scale-[0.98] sm:text-sm"
              >
                <ScanSearch className="h-4 w-4" aria-hidden="true" />
                <span>Start Inspection</span>
              </Link>
            </div>
          </div>

          {/* Mobile Navigation Panel */}
          {mobileMenuOpen ? (
            <div
              id="mobile-navigation-drawer"
              className="border-t border-slate-800 bg-[#090e17] px-4 py-4 lg:hidden"
            >
              <nav aria-label="Mobile Primary">{renderNavLinks()}</nav>
            </div>
          ) : null}
        </header>

        {/* Main Viewport */}
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 outline-none sm:px-6 sm:py-8 lg:px-8"
        >
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-800/80 bg-[#070b11]/90">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="font-bold tracking-wider text-slate-200"
                style={{ fontFamily: "var(--font-display)" }}
              >
                STEEL<span className="text-cyan-300">VISION</span> AI
              </span>
              <span aria-hidden="true">•</span>
              <span>Intelligent Steel Surface Defect Detection</span>
              <span aria-hidden="true">•</span>
              <span className="font-mono text-slate-300">GC10-DET Architecture</span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/classes" className="hover:text-cyan-300">
                10 Defect Classes
              </Link>
              <Link href="/dataset" className="hover:text-cyan-300">
                Dataset Explorer
              </Link>
              <Link href="/performance" className="hover:text-cyan-300">
                Performance Lab
              </Link>
              <Link href="/about" className="hover:text-cyan-300">
                API Integration
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
