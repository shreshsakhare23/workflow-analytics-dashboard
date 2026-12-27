"use client";

import { useCallback, useEffect, useState } from "react";
import { CreateWorkflowForm } from "@/components/CreateWorkflowForm";
import { MetricsCards } from "@/components/MetricsCards";
import { StatusBreakdownChart } from "@/components/StatusBreakdownChart";
import { WorkflowTable } from "@/components/WorkflowTable";
import type { WorkflowListResult, WorkflowStatus } from "@/lib/types";

export default function DashboardPage() {
  const [data, setData] = useState<WorkflowListResult | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWorkflows = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ page: String(page), pageSize: "6" });
    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    if (priority) params.set("priority", priority);

    try {
      const response = await fetch(`/api/workflows?${params.toString()}`, {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(`Request failed (${response.status})`);
      }
      const payload = (await response.json()) as WorkflowListResult;
      setData(payload);
    } catch {
      setError("Unable to load workflow analytics.");
    } finally {
      setLoading(false);
    }
  }, [page, priority, search, status]);

  useEffect(() => {
    void fetchWorkflows();
  }, [fetchWorkflows]);

  async function handleStatusChange(id: string, nextStatus: WorkflowStatus) {
    await fetch(`/api/workflows/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    void fetchWorkflows();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/workflows/${id}`, { method: "DELETE" });
    void fetchWorkflows();
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Workflow Analytics Dashboard
          </h1>
          <p className="text-sm text-slate-600">
            Track execution metrics, filter runs, and manage workflow states with validated APIs.
          </p>
        </div>
        {data && (
          <span className="inline-flex w-fit items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
            Storage: {data.storageBackend === "postgresql" ? "PostgreSQL" : "In-Memory Demo"}
          </span>
        )}
      </header>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {data && (
        <>
          <MetricsCards metrics={data.metrics} />
          <StatusBreakdownChart metrics={data.metrics} />
        </>
      )}

      <CreateWorkflowForm
        onCreated={() => {
          setPage(1);
          void fetchWorkflows();
        }}
      />

      <section className="flex flex-col gap-3 sm:flex-row">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search title, owner, or category..."
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
        >
          <option value="">All statuses</option>
          <option value="queued">Queued</option>
          <option value="running">Running</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
        </select>
        <select
          value={priority}
          onChange={(e) => {
            setPriority(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
        >
          <option value="">All priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </section>

      {loading && !data ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading workflows...
        </div>
      ) : data ? (
        <WorkflowTable
          items={data.items}
          page={data.page}
          totalPages={data.totalPages}
          total={data.total}
          onPageChange={setPage}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
        />
      ) : null}
    </main>
  );
}
