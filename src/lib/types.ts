export type WorkflowStatus = "queued" | "running" | "completed" | "failed";
export type WorkflowPriority = "low" | "medium" | "high";

export interface WorkflowRecord {
  id: string;
  title: string;
  owner: string;
  category: string;
  status: WorkflowStatus;
  priority: WorkflowPriority;
  durationMs: number;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowMetrics {
  total: number;
  completed: number;
  running: number;
  failed: number;
  queued: number;
  completionRate: number;
  avgDurationMs: number;
}

export interface WorkflowListResult {
  items: WorkflowRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  metrics: WorkflowMetrics;
  storageBackend: "postgresql" | "memory";
}

export interface WorkflowFilterParams {
  status?: WorkflowStatus;
  priority?: WorkflowPriority;
  search?: string;
  page: number;
  pageSize: number;
}

export interface CreateWorkflowInput {
  title: string;
  owner: string;
  category: string;
  status: WorkflowStatus;
  priority: WorkflowPriority;
  durationMs: number;
}

export interface UpdateWorkflowInput {
  status?: WorkflowStatus;
  priority?: WorkflowPriority;
  durationMs?: number;
}
