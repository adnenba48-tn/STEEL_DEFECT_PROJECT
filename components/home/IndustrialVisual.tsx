import { Cpu, Layers, ScanLine, ShieldCheck } from "lucide-react";

export function IndustrialVisual() {
  return (
    <div
      className="glass-panel-strong industrial-grid relative overflow-hidden rounded-2xl p-5 sm:p-6"
      aria-label="Schematic illustration of STEELVISION AI surface scanning pipeline"
      role="img"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-cyan-500/8 via-transparent to-blue-500/12"
      />

      {/* Top telemetry bar */}
      <div className="relative flex items-center justify-between border-b border-slate-700/70 pb-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
          <span className="font-mono text-xs font-semibold tracking-wider text-cyan-200">
            LINE-SCAN OPTICS // READY
          </span>
        </div>
        <span className="rounded border border-slate-700 bg-slate-900/90 px-2 py-0.5 font-mono text-[11px] text-slate-300">
          GC10-DET • 10 CLASSES
        </span>
      </div>

      {/* Stylized Cold-Rolled Steel Strip Visualization */}
      <div className="relative my-5 overflow-hidden rounded-xl border border-cyan-400/25 bg-[#060a10] p-4">
        {/* Metallic steel texture SVG */}
        <svg
          viewBox="0 0 480 220"
          className="block h-auto w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="steelSurface" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="35%" stopColor="#334155" />
              <stop offset="65%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="scanBeam" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(34,211,238,0)" />
              <stop offset="50%" stopColor="rgba(34,211,238,0.45)" />
              <stop offset="100%" stopColor="rgba(34,211,238,0)" />
            </linearGradient>
          </defs>

          {/* Rolled steel background */}
          <rect width="480" height="220" rx="10" fill="url(#steelSurface)" />

          {/* Subtle brushed rolling lines */}
          <g stroke="rgba(148,163,184,0.14)" strokeWidth="1">
            <line x1="0" y1="30" x2="480" y2="30" />
            <line x1="0" y1="64" x2="480" y2="64" />
            <line x1="0" y1="98" x2="480" y2="98" />
            <line x1="0" y1="132" x2="480" y2="132" />
            <line x1="0" y1="166" x2="480" y2="166" />
            <line x1="0" y1="196" x2="480" y2="196" />
          </g>

          {/* Target ROI Reticle 1 */}
          <g transform="translate(88, 52)">
            <rect
              x="0"
              y="0"
              width="116"
              height="82"
              rx="4"
              fill="rgba(34,211,238,0.06)"
              stroke="#22d3ee"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <path d="M0 12 V0 H12 M104 0 H116 V12 M0 70 V82 H12 M104 82 H116 V70" stroke="#67e8f9" strokeWidth="2.5" fill="none" />
            <ellipse cx="58" cy="41" rx="22" ry="9" fill="rgba(15,23,42,0.75)" stroke="rgba(148,163,184,0.45)" strokeWidth="1" />
            <text x="8" y="-7" fill="#67e8f9" fontSize="10" fontFamily="monospace">
              ROI_01 • SURFACE SCAN
            </text>
          </g>

          {/* Target ROI Reticle 2 */}
          <g transform="translate(274, 88)">
            <rect
              x="0"
              y="0"
              width="132"
              height="84"
              rx="4"
              fill="rgba(59,130,246,0.08)"
              stroke="#60a5fa"
              strokeWidth="1.5"
            />
            <path d="M18 42 Q66 20 112 46" stroke="#93c5fd" strokeWidth="2" fill="none" strokeLinecap="round" />
            <text x="8" y="-7" fill="#93c5fd" fontSize="10" fontFamily="monospace">
              ROI_02 • SEAM PROFILE
            </text>
          </g>

          {/* Horizontal Laser Scan Line */}
          <rect x="0" y="96" width="480" height="22" fill="url(#scanBeam)" />
          <line x1="0" y1="107" x2="480" y2="107" stroke="#22d3ee" strokeWidth="1.5" />
        </svg>

        {/* Subtle animated laser sweep */}
        <div
          aria-hidden="true"
          className="animate-scanline pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-transparent via-cyan-400/15 to-transparent"
        />
      </div>

      {/* Pipeline Status Footer */}
      <div className="relative grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
            <ScanLine className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            <span>Acquisition</span>
          </div>
          <p className="mt-1 font-mono text-xs text-slate-400">JPG / PNG / WEBP</p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
            <Layers className="h-3.5 w-3.5 text-blue-300" aria-hidden="true" />
            <span>Classification</span>
          </div>
          <p className="mt-1 font-mono text-xs text-slate-400">10-Class Taxonomy</p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
            <Cpu className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            <span>API Ready</span>
          </div>
          <p className="mt-1 font-mono text-xs text-slate-400">FastAPI /predict</p>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-400">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
        <span>
          Illustrative scanner schematic — live inference results appear after connecting your AI backend.
        </span>
      </div>
    </div>
  );
}
