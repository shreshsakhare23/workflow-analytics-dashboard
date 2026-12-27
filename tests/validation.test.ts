import { describe, expect, it } from "vitest";
import {
  createWorkflowSchema,
  parseWorkflowFilters,
  updateWorkflowSchema,
} from "../src/lib/validation";

describe("workflow validation", () => {
  it("accepts valid workflow payloads and applies defaults", () => {
    const parsed = createWorkflowSchema.parse({
      title: "Run nightly benchmark",
      owner: "Shresh",
      category: "evaluation",
    });
    expect(parsed.status).toBe("queued");
    expect(parsed.priority).toBe("medium");
    expect(parsed.durationMs).toBe(0);
  });

  it("rejects short titles and empty updates", () => {
    expect(
      createWorkflowSchema.safeParse({ title: "x", owner: "A", category: "qa" }).success
    ).toBe(false);
    expect(updateWorkflowSchema.safeParse({}).success).toBe(false);
  });

  it("clamps pagination and ignores invalid filter values", () => {
    const filters = parseWorkflowFilters(
      new URLSearchParams("status=invalid&priority=high&page=-3&pageSize=200&search=RAG")
    );
    expect(filters.status).toBeUndefined();
    expect(filters.priority).toBe("high");
    expect(filters.page).toBe(1);
    expect(filters.pageSize).toBe(6);
    expect(filters.search).toBe("RAG");
  });
});
