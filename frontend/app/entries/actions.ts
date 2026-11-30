"use server";

import { notFound, redirect } from "next/navigation";
import { ApiConflictError, ApiNotFoundError } from "@/lib/api-client/client";
import {
  createMealEntry,
  deleteMealEntry,
  duplicateMealEntry,
  updateMealEntry,
} from "@/lib/api-client/meal-entries";
import type { FieldErrors, MealCounts } from "@/lib/api-client/types";
import { parseCount, readText } from "@/lib/form-data";
import { toFormState } from "@/lib/form-errors";
import type { FormState, FormValues } from "@/lib/form-state";
import { MAX_YEAR, MIN_YEAR, parseMonth, parseYear } from "@/lib/period";
import { revalidateAllPages } from "@/lib/revalidate";

// Form field names, used to keep only the API messages that belong to this form.
const ENTRY_FIELDS = ["classId", "month", "year", "breakfastCount", "lunchCount", "snackCount", "eveningSnackCount"] as const;
const COUNT_FIELDS = ["breakfastCount", "lunchCount", "snackCount", "eveningSnackCount"] as const;

const COUNT_ERROR = "Entrez un nombre entier positif ou nul.";
const PERIOD_FIELDS = ["month", "year"] as const;

const YEAR_ERROR = `Entrez une année entre ${MIN_YEAR} et ${MAX_YEAR}.`;
const MONTH_ERROR = "Choisissez un mois.";
const CONFLICT_FALLBACK = "Une saisie existe déjà pour cette classe, ce mois et cette année.";

// These actions stay thin: read the form, call the API client, then redirect or return the errors.
// redirect() and notFound() work by throwing, so they are never called inside a try block.

// A new entry. When one already exists for the class, month and year, the API answers 409 and the form
// asks for confirmation; confirming submits again with the "replace" button (replace=true).
export async function createEntryAction(_previousState: FormState, formData: FormData): Promise<FormState> {
  const values = readValues(formData, ENTRY_FIELDS);
  const counts = parseCounts(values);
  if ("fieldErrors" in counts) return { status: "error", message: null, fieldErrors: counts.fieldErrors, values };

  const replace = readText(formData, "replace") === "true";

  try {
    await createMealEntry(
      {
        classId: Number(values.classId),
        month: Number(values.month),
        year: Number(values.year),
        ...counts.counts,
      },
      replace,
    );
  } catch (error) {
    if (error instanceof ApiConflictError) {
      return { status: "conflict", message: error.detail || CONFLICT_FALLBACK, values };
    }
    return toFormState(error, ENTRY_FIELDS, values);
  }

  revalidateAllPages();
  redirect("/entries");
}

// Bound to the entry id by the edit page: updateEntryAction.bind(null, entry.id).
// Only the four counts can change; class, month and year identify the entry.
export async function updateEntryAction(
  entryId: number,
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = readValues(formData, COUNT_FIELDS);
  const counts = parseCounts(values);
  if ("fieldErrors" in counts) return { status: "error", message: null, fieldErrors: counts.fieldErrors, values };

  try {
    await updateMealEntry(entryId, counts.counts);
  } catch (error) {
    // Deleted in another tab while the form was open.
    if (error instanceof ApiNotFoundError) notFound();
    return toFormState(error, COUNT_FIELDS, values);
  }

  revalidateAllPages();
  redirect("/entries");
}

// Bound to the copied entry id by the duplicate page: duplicateEntryAction.bind(null, entry.id).
// An existing entry is never overwritten here: a 409 is shown as a message and another period can be chosen.
export async function duplicateEntryAction(
  entryId: number,
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = readValues(formData, PERIOD_FIELDS);
  const month = parseMonth(values.month);
  const year = parseYear(values.year);

  if (month === null || year === null) {
    const fieldErrors: FieldErrors = {};
    if (month === null) fieldErrors.month = [MONTH_ERROR];
    if (year === null) fieldErrors.year = [YEAR_ERROR];
    return { status: "error", message: null, fieldErrors, values };
  }

  try {
    await duplicateMealEntry(entryId, { month, year });
  } catch (error) {
    // The copied entry was deleted while the form was open.
    if (error instanceof ApiNotFoundError) notFound();
    if (error instanceof ApiConflictError) {
      return { status: "error", message: error.detail || CONFLICT_FALLBACK, fieldErrors: {}, values };
    }
    return toFormState(error, PERIOD_FIELDS, values);
  }

  revalidateAllPages();
  redirect("/entries");
}

export async function deleteEntryAction(entryId: number): Promise<void> {
  try {
    await deleteMealEntry(entryId);
  } catch (error) {
    // Already deleted (for example in another tab): the goal is reached, so carry on.
    if (!(error instanceof ApiNotFoundError)) throw error;
  }

  revalidateAllPages();
  redirect("/entries");
}

function readValues(formData: FormData, fields: readonly string[]): FormValues {
  return Object.fromEntries(fields.map((field) => [field, readText(formData, field)]));
}

// Checks the four counts here, so an empty field or a decimal gets a clear message under its field.
// The API still validates (range) and has the last word.
function parseCounts(values: FormValues): { counts: MealCounts } | { fieldErrors: FieldErrors } {
  const fieldErrors: FieldErrors = {};
  const parsed: Record<string, number> = {};

  for (const field of COUNT_FIELDS) {
    const count = parseCount(values[field]);
    if (count === null) fieldErrors[field] = [COUNT_ERROR];
    else parsed[field] = count;
  }

  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };
  return {
    counts: {
      breakfastCount: parsed.breakfastCount,
      lunchCount: parsed.lunchCount,
      snackCount: parsed.snackCount,
      eveningSnackCount: parsed.eveningSnackCount,
    },
  };
}
