"use client";

import type { WorkflowMetrics } from "@/lib/types";

interface StatusBreakdownChartProps {
  metrics: WorkflowMetrics;
}

const SEGMENTS = [
  { key: "completed" as const, label: "Completed", color: "bg-emerald-500" },
  { key: "running" as const, label: "Running", color: "bg-sky-500" },
  { key: "queued" as const, label: "Queued", color: "bg-amber-400" },
  { key: "failed" as const, label: "Failed", color: "bg-rose-500" },
];

export function StatusBreakdownChart({ metrics }: StatusBreakdownChartProps) {
  const denom = Math.max(metrics.total, 1);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900">Status Distribution</h2>
        <span className="text-xs text-slate-500">{metrics.total} total records</span>
      </div>

      <div className="mt-4 flex h-4 w-full overflow-hidden rounded-full bg-slate-100">
        {SEGMENTS.map((seg) => {
          const pct = (metrics[seg.key] / denom) * 100;
          if (pct === 0) return null;
          return (
            <div
              key={seg.key}
              className={seg.color}
              style={{ width: `${pct}%` }}
              title={`${seg.label}: ${metrics[seg.key]}`}
            />
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {SEGMENTS.map((seg) => (
          <div key={seg.key} className="flex items-center gap-2 text-sm text-slate-700">
            <span className={`h-2.5 w-2.5 rounded-full ${seg.color}`} />
            <span>{seg.label}</span>
            <span className="ml-auto font-medium text-slate-900">{metrics[seg.key]}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
