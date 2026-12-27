"use client";

import { useState, type FormEvent } from "react";
import type { WorkflowPriority, WorkflowStatus } from "@/lib/types";

interface CreateWorkflowFormProps {
  onCreated: () => void;
}

export function CreateWorkflowForm({ onCreated }: CreateWorkflowFormProps) {
  const [title, setTitle] = useState("");
  const [owner, setOwner] = useState("");
  const [category, setCategory] = useState("evaluation");
  const [status, setStatus] = useState<WorkflowStatus>("queued");
  const [priority, setPriority] = useState<WorkflowPriority>("medium");
  const [durationMs, setDurationMs] = useState("0");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/workflows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          owner,
          category,
          status,
          priority,
          durationMs: Number(durationMs) || 0,
        }),
      });
      if (!response.ok) {
        const body = (await response.json()) as { error?: string };
        setError(body.error ?? "Failed to create workflow.");
        return;
      }
      setTitle("");
      setOwner("");
      setDurationMs("0");
      onCreated();
    } catch {
      setError("Network error while creating workflow.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <h2 className="text-sm font-semibold text-slate-900">Log Workflow Run</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Workflow title"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none lg:col-span-2"
        />
        <input
          required
          value={owner}
          onChange={(e) => setOwner(e.target.value)}
          placeholder="Owner"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
        />
        <input
          required
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Category"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as WorkflowStatus)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
        >
          <option value="queued">Queued</option>
          <option value="running">Running</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
        </select>
        <div className="flex gap-2">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as WorkflowPriority)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <button
            type="submit"
            disabled={submitting}
            className="shrink-0 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {submitting ? "Adding..." : "Add"}
          </button>
        </div>
      </div>
      {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
    </form>
  );
}
