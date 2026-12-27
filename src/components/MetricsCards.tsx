"use client";

import type { WorkflowMetrics } from "@/lib/types";

interface MetricsCardsProps {
  metrics: WorkflowMetrics;
}

export function MetricsCards({ metrics }: MetricsCardsProps) {
  const cards = [
    { label: "Total Workflows", value: String(metrics.total), tone: "text-slate-900" },
    { label: "Completion Rate", value: `${metrics.completionRate}%`, tone: "text-emerald-700" },
    { label: "Active / Running", value: String(metrics.running), tone: "text-sky-700" },
    {
      label: "Avg Duration",
      value: metrics.avgDurationMs > 0 ? `${(metrics.avgDurationMs / 1000).toFixed(1)}s` : "—",
      tone: "text-indigo-700",
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Workflow metrics">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
            {card.label}
          </p>
          <p className={`mt-2 text-2xl font-semibold ${card.tone}`}>{card.value}</p>
        </div>
      ))}
    </section>
  );
}
