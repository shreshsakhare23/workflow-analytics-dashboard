import { z } from "zod";
import type { WorkflowFilterParams } from "./types";

export const workflowStatusSchema = z.enum(["queued", "running", "completed", "failed"]);
export const workflowPrioritySchema = z.enum(["low", "medium", "high"]);

export const createWorkflowSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(120),
  owner: z.string().trim().min(2, "Owner is required").max(80),
  category: z.string().trim().min(2, "Category is required").max(50),
  status: workflowStatusSchema.default("queued"),
  priority: workflowPrioritySchema.default("medium"),
  durationMs: z.coerce.number().int().min(0).max(86_400_000).default(0),
});

export const updateWorkflowSchema = z
  .object({
    status: workflowStatusSchema.optional(),
    priority: workflowPrioritySchema.optional(),
    durationMs: z.coerce.number().int().min(0).max(86_400_000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export function parseWorkflowFilters(searchParams: URLSearchParams): WorkflowFilterParams {
  const statusRaw = searchParams.get("status");
  const priorityRaw = searchParams.get("priority");
  const searchRaw = searchParams.get("search")?.trim();
  const pageRaw = Number(searchParams.get("page") ?? "1");
  const pageSizeRaw = Number(searchParams.get("pageSize") ?? "6");

  const statusParsed = statusRaw ? workflowStatusSchema.safeParse(statusRaw) : null;
  const priorityParsed = priorityRaw ? workflowPrioritySchema.safeParse(priorityRaw) : null;

  return {
    status: statusParsed?.success ? statusParsed.data : undefined,
    priority: priorityParsed?.success ? priorityParsed.data : undefined,
    search: searchRaw ? searchRaw.slice(0, 100) : undefined,
    page: Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1,
    pageSize:
      Number.isFinite(pageSizeRaw) && pageSizeRaw >= 1 && pageSizeRaw <= 50
        ? Math.floor(pageSizeRaw)
        : 6,
  };
}
