// Reads the month and the year from the URL (?month=5&year=2026), with the current ones as defaults.
// The bounds match the API validation (backend/Api/Dtos/MealEntryDtos.cs).

export const MIN_YEAR = 2000;
export const MAX_YEAR = 2050;
const MAX_INT = 2147483647;

type SearchParams = Record<string, string | string[] | undefined>;

export function parseMonth(raw: string | undefined): number | null {
  return parseIntegerInRange(raw, 1, 12);
}

export function parseYear(raw: string | undefined): number | null {
  return parseIntegerInRange(raw, MIN_YEAR, MAX_YEAR);
}

export function parseClassId(raw: string | undefined): number | null {
  return parseIntegerInRange(raw, 1, MAX_INT);
}

// `now` is a parameter so the function stays pure (and testable); call it after reading searchParams.
export function resolvePeriod(params: SearchParams, now: Date): { month: number; year: number } {
  return {
    month: parseMonth(firstValue(params.month)) ?? now.getMonth() + 1,
    year: resolveYear(params, now),
  };
}

export function resolveYear(params: SearchParams, now: Date): number {
  return parseYear(firstValue(params.year)) ?? clampYear(now.getFullYear());
}

// The month after the given one: December leads to January of the next year.
// After the last accepted year there is no next month, so the given period is returned.
export function nextPeriod(month: number, year: number): { month: number; year: number } {
  if (month < 12) return { month: month + 1, year };
  if (year < MAX_YEAR) return { month: 1, year: year + 1 };
  return { month, year };
}

export function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function clampYear(year: number): number {
  return Math.min(Math.max(year, MIN_YEAR), MAX_YEAR);
}

function parseIntegerInRange(raw: string | undefined, min: number, max: number): number | null {
  if (raw === undefined || !/^\d+$/.test(raw.trim())) return null;
  const value = Number(raw);
  return value >= min && value <= max ? value : null;
}
