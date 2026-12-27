import { NextRequest, NextResponse } from "next/server";
import { getWorkflowRepository } from "@/lib/db";
import { createWorkflowSchema, parseWorkflowFilters } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const filters = parseWorkflowFilters(request.nextUrl.searchParams);
    const repo = getWorkflowRepository();
    const result = await repo.list(filters);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to list workflows:", error);
    return NextResponse.json({ error: "Failed to load workflow records." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = createWorkflowSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const repo = getWorkflowRepository();
    const created = await repo.create(parsed.data);
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Failed to create workflow:", error);
    return NextResponse.json({ error: "Failed to create workflow record." }, { status: 500 });
  }
}
