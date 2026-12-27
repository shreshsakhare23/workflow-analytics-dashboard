import { Pool } from "pg";
import {
  InMemoryWorkflowRepository,
  PostgresWorkflowRepository,
  type WorkflowRepository,
} from "./repository";

declare global {
  // eslint-disable-next-line no-var
  var __workflowRepo: WorkflowRepository | undefined;
  // eslint-disable-next-line no-var
  var __workflowPool: Pool | undefined;
}

export function getWorkflowRepository(): WorkflowRepository {
  if (globalThis.__workflowRepo) {
    return globalThis.__workflowRepo;
  }

  const connectionString = process.env.DATABASE_URL;
  if (connectionString && connectionString.trim().length > 0) {
    const pool = globalThis.__workflowPool ?? new Pool({ connectionString });
    globalThis.__workflowPool = pool;
    globalThis.__workflowRepo = new PostgresWorkflowRepository(pool);
  } else {
    globalThis.__workflowRepo = new InMemoryWorkflowRepository();
  }
  return globalThis.__workflowRepo;
}
