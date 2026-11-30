import { describe, expect, it } from "vitest";
import { mealAmount } from "./meal-amount";

describe("mealAmount", () => {
  it("multiplies each count by its unit price", () => {
    // 2 breakfasts (800), 1 lunch (2 500), 4 snacks (500), 3 evening snacks (600)
    expect(mealAmount({ breakfastCount: 2, lunchCount: 1, snackCount: 4, eveningSnackCount: 3 })).toBe(7900);
    expect(mealAmount({ breakfastCount: 16, lunchCount: 19, snackCount: 51, eveningSnackCount: 0 })).toBe(85800);
  });

  it("prices an evening snack at 600 Ar, not like a snack", () => {
    expect(mealAmount({ breakfastCount: 0, lunchCount: 0, snackCount: 0, eveningSnackCount: 10 })).toBe(6000);
  });

  it("is zero when nothing was served", () => {
    expect(mealAmount({ breakfastCount: 0, lunchCount: 0, snackCount: 0, eveningSnackCount: 0 })).toBe(0);
  });

  it("gives for a total the sum of the amounts of its rows", () => {
    const rows = [
      { breakfastCount: 0, lunchCount: 0, snackCount: 0, eveningSnackCount: 0 },
      { breakfastCount: 2, lunchCount: 1, snackCount: 4, eveningSnackCount: 3 },
      { breakfastCount: 16, lunchCount: 19, snackCount: 51, eveningSnackCount: 7 },
    ];
    const totals = { breakfastCount: 18, lunchCount: 20, snackCount: 55, eveningSnackCount: 10 };

    expect(mealAmount(totals)).toBe(rows.reduce((sum, row) => sum + mealAmount(row), 0));
    expect(mealAmount(totals)).toBe(97900);
  });
});
