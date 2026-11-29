import { apiFetch } from "./client";
import type { SchoolClass } from "./types";

// One small function per endpoint of ClassesController.

export function listClasses(): Promise<SchoolClass[]> {
  return apiFetch("/api/classes");
}
