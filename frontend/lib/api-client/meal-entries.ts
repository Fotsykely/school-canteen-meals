import { apiFetch, apiFetchNoContent, jsonRequest } from "./client";
import type { EntryPeriod, MealCounts, MealEntry, MealEntryInput, MealSummary } from "./types";

// One small function per endpoint of MealEntriesController. Pages and Server Actions call these
// and never deal with fetch or status codes.

export function listMealEntries(filter: {classId?: number, year?: number, month?: number} = {}): Promise<MealEntry[]> {
    const params = new URLSearchParams;
    if(filter.classId != undefined) params.set("classId", String(filter.classId));
    if(filter.year != undefined) params.set("year", String(filter.year));
    if(filter.month != undefined) params.set("month", String(filter.month));
    const query = params.toString();
    return apiFetch(`/api/meal-entries${query ? `?${query}` : ''}`);
}

export function getMealEntry(id: number): Promise<MealEntry> {
  return apiFetch(`/api/meal-entries/${id}`);
}

// Throws ApiConflictError when an entry already exists for the class, month and year,
// unless `replace` is true: the existing entry then gets the new counts.
export function createMealEntry(input: MealEntryInput, replace = false): Promise<MealEntry> {
  return apiFetch(`/api/meal-entries${replace ? "?replace=true" : ""}`, jsonRequest("POST", input));
}

export function updateMealEntry(id: number, counts: MealCounts): Promise<MealEntry> {
  return apiFetch(`/api/meal-entries/${id}`, jsonRequest("PUT", counts));
}

// Copies the class and the counts of an entry to another period.
// Throws ApiConflictError when the class already has an entry for that period.
export function duplicateMealEntry(id: number, period: EntryPeriod): Promise<MealEntry> {
  return apiFetch(`/api/meal-entries/${id}/duplicate`, jsonRequest("POST", period));
}

export function deleteMealEntry(id: number): Promise<void> {
  return apiFetchNoContent(`/api/meal-entries/${id}`, { method: "DELETE" });
}

export function getMealSummary(year: number): Promise<MealSummary> {
  return apiFetch(`/api/meal-entries/summary?year=${year}`);
}
