import { randomUUID } from "node:crypto";
import type { Pool } from "pg";
import { INITIAL_WORKFLOWS } from "./seed-data";
import type {
  CreateWorkflowInput,
  UpdateWorkflowInput,
  WorkflowFilterParams,
  WorkflowListResult,
  WorkflowMetrics,
  WorkflowRecord,
} from "./types";

export interface WorkflowRepository {
  list(filters: WorkflowFilterParams): Promise<WorkflowListResult>;
  create(input: CreateWorkflowInput): Promise<WorkflowRecord>;
  update(id: string, input: UpdateWorkflowInput): Promise<WorkflowRecord | null>;
  remove(id: string): Promise<boolean>;
}

export function computeMetrics(records: WorkflowRecord[]): WorkflowMetrics {
  const total = records.length;
  const completed = records.filter((r) => r.status === "completed").length;
  const running = records.filter((r) => r.status === "running").length;
  const failed = records.filter((r) => r.status === "failed").length;
  const queued = records.filter((r) => r.status === "queued").length;
  const timed = records.filter((r) => r.durationMs > 0);
  const avgDurationMs =
    timed.length === 0
      ? 0
      : Math.round(timed.reduce((sum, r) => sum + r.durationMs, 0) / timed.length);

  return {
    total,
    completed,
    running,
    failed,
    queued,
    completionRate: total === 0 ? 0 : Math.round((completed / total) * 1000) / 10,
    avgDurationMs,
  };
}

export class InMemoryWorkflowRepository implements WorkflowRepository {
  private records: WorkflowRecord[];

  constructor(seed: WorkflowRecord[] = INITIAL_WORKFLOWS) {
    this.records = seed.map((item) => ({ ...item }));
  }

  async list(filters: WorkflowFilterParams): Promise<WorkflowListResult> {
    const query = filters.search?.toLowerCase();
    const filtered = this.records
      .filter((r) => (filters.status ? r.status === filters.status : true))
      .filter((r) => (filters.priority ? r.priority === filters.priority : true))
      .filter((r) =>
        query
          ? r.title.toLowerCase().includes(query) ||
            r.owner.toLowerCase().includes(query) ||
            r.category.toLowerCase().includes(query)
          : true
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / filters.pageSize));
    const page = Math.min(filters.page, totalPages);
    const start = (page - 1) * filters.pageSize;

    return {
      items: filtered.slice(start, start + filters.pageSize),
      total,
      page,
      pageSize: filters.pageSize,
      totalPages,
      metrics: computeMetrics(this.records),
      storageBackend: "memory",
    };
  }

  async create(input: CreateWorkflowInput): Promise<WorkflowRecord> {
    const timestamp = new Date().toISOString();
    const record: WorkflowRecord = {
      id: `wf-${randomUUID().slice(0, 8)}`,
      ...input,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    this.records.unshift(record);
    return record;
  }

  async update(id: string, input: UpdateWorkflowInput): Promise<WorkflowRecord | null> {
    const target = this.records.find((r) => r.id === id);
    if (!target) return null;
    if (input.status !== undefined) target.status = input.status;
    if (input.priority !== undefined) target.priority = input.priority;
    if (input.durationMs !== undefined) target.durationMs = input.durationMs;
    target.updatedAt = new Date().toISOString();
    return { ...target };
  }

  async remove(id: string): Promise<boolean> {
    const prev = this.records.length;
    this.records = this.records.filter((r) => r.id !== id);
    return this.records.length < prev;
  }
}

interface WorkflowDbRow {
  id: string;
  title: string;
  owner: string;
  category: string;
  status: WorkflowRecord["status"];
  priority: WorkflowRecord["priority"];
  duration_ms: number;
  created_at: Date | string;
  updated_at: Date | string;
}

function mapRow(row: WorkflowDbRow): WorkflowRecord {
  return {
    id: row.id,
    title: row.title,
    owner: row.owner,
    category: row.category,
    status: row.status,
    priority: row.priority,
    durationMs: Number(row.duration_ms),
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

export class PostgresWorkflowRepository implements WorkflowRepository {
  constructor(private readonly pool: Pool) {}

  async list(filters: WorkflowFilterParams): Promise<WorkflowListResult> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filters.status) {
      params.push(filters.status);
      conditions.push(`status = $${params.length}`);
    }
    if (filters.priority) {
      params.push(filters.priority);
      conditions.push(`priority = $${params.length}`);
    }
    if (filters.search) {
      params.push(`%${filters.search}%`);
      const idx = params.length;
      conditions.push(`(title ILIKE $${idx} OR owner ILIKE $${idx} OR category ILIKE $${idx})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const countRes = await this.pool.query<{ total: string }>(
      `SELECT COUNT(*)::text AS total FROM workflows ${whereClause}`,
      params
    );
    const total = Number(countRes.rows[0]?.total ?? 0);
    const totalPages = Math.max(1, Math.ceil(total / filters.pageSize));
    const page = Math.min(filters.page, totalPages);
    const offset = (page - 1) * filters.pageSize;

    const rowsRes = await this.pool.query<WorkflowDbRow>(
      `
      SELECT id, title, owner, category, status, priority, duration_ms, created_at, updated_at
      FROM workflows
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
      `,
      [...params, filters.pageSize, offset]
    );

    const metricsRes = await this.pool.query<{
      total: string;
      completed: string;
      running: string;
      failed: string;
      queued: string;
      avg_duration: string | null;
    }>(
      `
      SELECT
        COUNT(*)::text AS total,
        COUNT(*) FILTER (WHERE status = 'completed')::text AS completed,
        COUNT(*) FILTER (WHERE status = 'running')::text AS running,
        COUNT(*) FILTER (WHERE status = 'failed')::text AS failed,
        COUNT(*) FILTER (WHERE status = 'queued')::text AS queued,
        AVG(duration_ms) FILTER (WHERE duration_ms > 0)::text AS avg_duration
      FROM workflows
      `
    );

    const m = metricsRes.rows[0];
    const allTotal = Number(m?.total ?? 0);
    const completed = Number(m?.completed ?? 0);

    return {
      items: rowsRes.rows.map(mapRow),
      total,
      page,
      pageSize: filters.pageSize,
      totalPages,
      metrics: {
        total: allTotal,
        completed,
        running: Number(m?.running ?? 0),
        failed: Number(m?.failed ?? 0),
        queued: Number(m?.queued ?? 0),
        completionRate: allTotal === 0 ? 0 : Math.round((completed / allTotal) * 1000) / 10,
        avgDurationMs: m?.avg_duration ? Math.round(Number(m.avg_duration)) : 0,
      },
      storageBackend: "postgresql",
    };
  }

  async create(input: CreateWorkflowInput): Promise<WorkflowRecord> {
    const id = `wf-${randomUUID().slice(0, 8)}`;
    const res = await this.pool.query<WorkflowDbRow>(
      `
      INSERT INTO workflows (id, title, owner, category, status, priority, duration_ms)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, title, owner, category, status, priority, duration_ms, created_at, updated_at
      `,
      [id, input.title, input.owner, input.category, input.status, input.priority, input.durationMs]
    );
    return mapRow(res.rows[0]);
  }

  async update(id: string, input: UpdateWorkflowInput): Promise<WorkflowRecord | null> {
    const fields: string[] = [];
    const params: unknown[] = [];

    if (input.status !== undefined) {
      params.push(input.status);
      fields.push(`status = $${params.length}`);
    }
    if (input.priority !== undefined) {
      params.push(input.priority);
      fields.push(`priority = $${params.length}`);
    }
    if (input.durationMs !== undefined) {
      params.push(input.durationMs);
      fields.push(`duration_ms = $${params.length}`);
    }
    fields.push("updated_at = NOW()");
    params.push(id);

    const res = await this.pool.query<WorkflowDbRow>(
      `
      UPDATE workflows
      SET ${fields.join(", ")}
      WHERE id = $${params.length}
      RETURNING id, title, owner, category, status, priority, duration_ms, created_at, updated_at
      `,
      params
    );
    return res.rows[0] ? mapRow(res.rows[0]) : null;
  }

  async remove(id: string): Promise<boolean> {
    const res = await this.pool.query("DELETE FROM workflows WHERE id = $1", [id]);
    return (res.rowCount ?? 0) > 0;
  }
}
