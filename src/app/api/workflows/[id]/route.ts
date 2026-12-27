import { NextRequest, NextResponse } from "next/server";
import { getWorkflowRepository } from "@/lib/db";
import { updateWorkflowSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = updateWorkflowSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const repo = getWorkflowRepository();
    const updated = await repo.update(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: `Workflow '${id}' not found.` }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Failed to update workflow:", error);
    return NextResponse.json({ error: "Failed to update workflow record." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const repo = getWorkflowRepository();
    const deleted = await repo.remove(id);
    if (!deleted) {
      return NextResponse.json({ error: `Workflow '${id}' not found.` }, { status: 404 });
    }
    return NextResponse.json({ deleted: id });
  } catch (error) {
    console.error("Failed to delete workflow:", error);
    return NextResponse.json({ error: "Failed to delete workflow record." }, { status: 500 });
  }
}
