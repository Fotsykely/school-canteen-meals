import type { MealCounts } from "./api-client/types";

// Unit prices in Ariary. They mirror MealEntry in the API (backend/Api/Entities/MealEntry.cs).
export const BREAKFAST_PRICE = 800;
export const LUNCH_PRICE = 2500;
export const SNACK_PRICE = 500;
export const EVENING_SNACK_PRICE = 600;

// The amount of the four counts: each count times its unit price.
export function mealAmount(counts: MealCounts): number {
  return (
    counts.breakfastCount * BREAKFAST_PRICE +
    counts.lunchCount * LUNCH_PRICE +
    counts.snackCount * SNACK_PRICE +
    counts.eveningSnackCount * EVENING_SNACK_PRICE
  );
}
