import { describe, expect, it } from "vitest";
import { mealAmount } from "./meal-amount";

describe("mealAmount", () => {
  it("multiplies each count by its unit price", () => {
    // 2 breakfasts (800), 1 lunch (2 500), 4 snacks (500)
    expect(mealAmount({ breakfastCount: 2, lunchCount: 1, snackCount: 4 })).toBe(6100);
    expect(mealAmount({ breakfastCount: 16, lunchCount: 19, snackCount: 51 })).toBe(85800);
  });

  it("is zero when nothing was served", () => {
    expect(mealAmount({ breakfastCount: 0, lunchCount: 0, snackCount: 0 })).toBe(0);
  });

  it("gives for a total the sum of the amounts of its rows", () => {
    const rows = [
      { breakfastCount: 0, lunchCount: 0, snackCount: 0 },
      { breakfastCount: 2, lunchCount: 1, snackCount: 4 },
      { breakfastCount: 16, lunchCount: 19, snackCount: 51 },
    ];
    const totals = { breakfastCount: 18, lunchCount: 20, snackCount: 55 };

    expect(mealAmount(totals)).toBe(rows.reduce((sum, row) => sum + mealAmount(row), 0));
    expect(mealAmount(totals)).toBe(91900);
  });
});
