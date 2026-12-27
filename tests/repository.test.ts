import { describe, expect, it } from "vitest";
import { InMemoryWorkflowRepository } from "../src/lib/repository";

describe("InMemoryWorkflowRepository", () => {
  it("filters, paginates, creates, updates, and deletes workflow records", async () => {
    const repo = new InMemoryWorkflowRepository();
    const initial = await repo.list({ page: 1, pageSize: 5 });
    expect(initial.total).toBe(8);
    expect(initial.items).toHaveLength(5);
    expect(initial.totalPages).toBe(2);

    const created = await repo.create({
      title: "CI Smoke Check",
      owner: "QA Bot",
      category: "testing",
      status: "queued",
      priority: "high",
      durationMs: 1200,
    });
    expect(created.id.startsWith("wf-")).toBe(true);

    const filtered = await repo.list({
      status: "queued",
      priority: "high",
      page: 1,
      pageSize: 10,
    });
    expect(filtered.items.some((r) => r.id === created.id)).toBe(true);

    const updated = await repo.update(created.id, { status: "completed", durationMs: 2400 });
    expect(updated?.status).toBe("completed");
    expect(updated?.durationMs).toBe(2400);

    expect(await repo.remove(created.id)).toBe(true);
    expect(await repo.remove("wf-missing")).toBe(false);
  });
});
