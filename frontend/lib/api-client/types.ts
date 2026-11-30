// These types mirror the DTOs of the ASP.NET Core API (backend/Api/Dtos).
// When a DTO changes, update the matching type here.

export interface SchoolClass {
  id: number;
  name: string;
}

export interface MealEntry {
  id: number;
  classId: number;
  className: string;
  month: number; // 1 to 12
  year: number;
  breakfastCount: number;
  lunchCount: number;
  snackCount: number;
  eveningSnackCount: number;
}

// The four counts, the only part of an entry that can be edited.
export type MealCounts = {
  breakfastCount: number;
  lunchCount: number;
  snackCount: number;
  eveningSnackCount: number;
};

// Request body to copy an entry to another period.
export type EntryPeriod = {
  month: number; // 1 to 12
  year: number;
};

// Request body of a new entry: the class and period identify it.
export type MealEntryInput = MealCounts & {
  classId: number;
  month: number;
  year: number;
};

// One class of the yearly result. Amounts are in Ariary.
export interface MealSummaryRow extends MealCounts {
  classId: number;
  className: string;
  totalAmount: number;
}

export interface MealSummary {
  year: number;
  rows: MealSummaryRow[];
  totals: MealSummaryRow;
}

export type YearClassTotal = {
  year: number;
  classId: number;
  className: string;
  breakfastCount: number;
  lunchCount: number;
  snackCount: number;
  eveningSnackCount: number;
};

// Validation messages per form field, with camelCase field names: { month: ["Le mois doit être compris entre 1 et 12."] }
export type FieldErrors = Record<string, string[]>;
