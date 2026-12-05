"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { ArrowRight, Filter, Search, ShieldAlert } from "lucide-react";
import { GC10_DEFECT_CLASSES } from "@/lib/defect-classes";
import type { DefectCategory, DefectSeverity } from "@/types/inspection";

const CATEGORIES: Array<"All" | DefectCategory> = [
  "All",
  "Rolling & Edge Geometry",
  "Structural & Mechanical",
  "Surface Contamination",
  "Weld & Process Seam",
];

const SEVERITY_BADGE: Record<DefectSeverity, string> = {
  Critical: "border-rose-400/35 bg-rose-500/12 text-rose-200",
  High: "border-amber-400/35 bg-amber-500/12 text-amber-200",
  Moderate: "border-cyan-400/35 bg-cyan-500/12 text-cyan-200",
};

export function DefectClassesCatalog() {
  const searchInputId = useId();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | DefectCategory>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GC10_DEFECT_CLASSES.filter((item) => {
      const matchesCat =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.manufacturingCause.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [query, selectedCategory]);

  return (
    <div className="space-y-6">
      {/* Filter & Search Bar */}
      <div className="glass-panel flex flex-col gap-4 rounded-2xl p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <label htmlFor={searchInputId} className="visually-hidden">
            Search GC10-DET defect classes
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id={searchInputId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search class name, cause, or visual trait..."
            className="min-h-11 w-full rounded-xl border border-slate-700 bg-slate-950/80 py-2 pr-4 pl-10 text-sm text-slate-100 placeholder:text-slate-400 focus:border-cyan-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by defect category">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Category:</span>
          </span>
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(category)}
                className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                    : "border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-slate-600 hover:text-slate-100"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <p className="font-mono text-xs text-slate-400" aria-live="polite">
        Showing {filtered.length} of {GC10_DEFECT_CLASSES.length} GC10-DET defect classes
      </p>

      {/* Defect Grid */}
      {filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold text-slate-200">
            No defect classes match your search criteria.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("All");
            }}
            className="mt-4 inline-flex min-h-9 items-center rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((defect) => (
            <article
              key={defect.id}
              id={defect.id}
              className="glass-panel flex flex-col justify-between overflow-hidden rounded-2xl transition-colors hover:border-cyan-400/40"
            >
              <div>
                {/* Supplied Dataset Sample Crop */}
                <div className="relative border-b border-slate-800/90 bg-[#05080d] p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-cyan-300">
                      {defect.code} • {defect.id}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${SEVERITY_BADGE[defect.severity]}`}
                    >
                      <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                      <span>{defect.severity}</span>
                    </span>
                  </div>

                  <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                    <img
                      src={defect.sampleImagePath}
                      alt={`GC10-DET supplied training crop example for ${defect.name}`}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </div>
                  <p
                    className="mt-2 truncate font-mono text-[10px] text-slate-400"
                    title={defect.sampleSourceFile}
                  >
                    Source crop: {defect.sampleSourceFile}
                  </p>
                </div>

                {/* Defect Metadata */}
                <div className="space-y-3 p-5">
                  <div>
                    <span className="text-[11px] font-medium tracking-wider text-blue-300 uppercase">
                      {defect.category}
                    </span>
                    <h2
                      className="mt-0.5 text-xl font-bold text-slate-50"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {defect.name}
                    </h2>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-300">
                    {defect.summary}
                  </p>

                  <dl className="space-y-2 border-t border-slate-800/80 pt-3 text-xs">
                    <div>
                      <dt className="font-semibold text-slate-200">
                        Visual Signature
                      </dt>
                      <dd className="mt-0.5 text-slate-400">
                        {defect.visualSignature}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-200">
                        Typical Process Cause
                      </dt>
                      <dd className="mt-0.5 text-slate-400">
                        {defect.manufacturingCause}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="border-t border-slate-800/80 px-5 py-3.5">
                <Link
                  href="/inspect"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                >
                  <span>Inspect Surface Image</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
