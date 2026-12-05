"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  ClassDistributionRow,
  ClassSplitMatrixRow,
} from "@/types/inspection";

interface DatasetChartsProps {
  classDistribution: ClassDistributionRow[];
  classesBySplit: ClassSplitMatrixRow[];
}

export function DatasetCharts({
  classDistribution,
  classesBySplit,
}: DatasetChartsProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Class Distribution Chart */}
      <section className="glass-panel rounded-2xl p-6">
        <div className="mb-4">
          <h2
            className="text-lg font-semibold text-slate-50"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Class Distribution (Images per Class)
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Source: <code className="font-mono text-slate-300">results/class_distribution.csv</code>
          </p>
        </div>

        {classDistribution.length > 0 ? (
          <div className="h-80 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={classDistribution}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 24, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(148,163,184,0.12)"
                  horizontal={false}
                />
                <XAxis type="number" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="className"
                  width={108}
                  tick={{ fill: "#cbd5e1", fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid rgba(56,189,248,0.35)",
                    borderRadius: "0.75rem",
                    color: "#f1f5f9",
                    fontSize: "12px",
                  }}
                  formatter={(value) => [`${value} images`, "Count"]}
                />
                <Bar dataKey="imageCount" name="Images" radius={[0, 6, 6, 0]}>
                  {classDistribution.map((entry, idx) => (
                    <Cell
                      key={entry.classId}
                      fill={idx % 2 === 0 ? "#22d3ee" : "#3b82f6"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-xs text-slate-400">
            Class distribution data not available.
          </p>
        )}
      </section>

      {/* Train / Valid / Test Split Chart */}
      <section className="glass-panel rounded-2xl p-6">
        <div className="mb-4">
          <h2
            className="text-lg font-semibold text-slate-50"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Train / Validation / Test Split by Class
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Source: <code className="font-mono text-slate-300">results/classes_by_split.csv</code>
          </p>
        </div>

        {classesBySplit.length > 0 ? (
          <div className="h-80 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={classesBySplit}
                margin={{ top: 8, right: 16, left: 0, bottom: 32 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(148,163,184,0.12)"
                  vertical={false}
                />
                <XAxis
                  dataKey="className"
                  angle={-30}
                  textAnchor="end"
                  interval={0}
                  height={64}
                  tick={{ fill: "#cbd5e1", fontSize: 10 }}
                />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid rgba(56,189,248,0.35)",
                    borderRadius: "0.75rem",
                    color: "#f1f5f9",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px", color: "#cbd5e1" }} />
                <Bar dataKey="train" stackId="split" name="Train" fill="#22d3ee" />
                <Bar dataKey="valid" stackId="split" name="Validation" fill="#3b82f6" />
                <Bar
                  dataKey="test"
                  stackId="split"
                  name="Test"
                  fill="#6366f1"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-xs text-slate-400">
            Per-class split breakdown not available.
          </p>
        )}
      </section>
    </div>
  );
}
