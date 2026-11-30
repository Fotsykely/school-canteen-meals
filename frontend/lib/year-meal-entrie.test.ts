import { describe, expect, it } from "vitest";
import type { MealEntry } from "./api-client/types";
import { CountByClass, GroupByYear, lunchesByClass, sumCount, totalByYear } from "./year-meal-entrie";

function entry(id: number, classId: number, year: number, month: number, counts: [number, number, number, number?]): MealEntry {
  return {
    id,
    classId,
    className: `classe ${classId}`,
    year,
    month,
    breakfastCount: counts[0],
    lunchCount: counts[1],
    snackCount: counts[2],
    eveningSnackCount: counts[3] ?? 0,
  };
}

const ENTRIES = [
  entry(1, 1, 2025, 1, [1, 2, 3, 1]),
  entry(2, 1, 2025, 2, [4, 5, 6, 2]),
  entry(3, 1, 2026, 3, [7, 8, 9, 3]),
  entry(4, 2, 2026, 3, [10, 10, 10, 10]),
];

describe("GroupByYear", () => {
  it("puts the entries of the same year together, in their original order", () => {
    const groups = GroupByYear(ENTRIES.filter((e) => e.classId === 1));

    expect(groups.map((g) => g.year)).toEqual([2025, 2026]);
    expect(groups[0].entries.map((e) => e.month)).toEqual([1, 2]);
    expect(groups[1].entries.map((e) => e.month)).toEqual([3]);
  });

  it("orders the years like their first appearance", () => {
    const newestFirst = [entry(1, 1, 2026, 6, [0, 0, 0]), entry(2, 1, 2025, 12, [0, 0, 0]), entry(3, 1, 2026, 5, [0, 0, 0])];

    expect(GroupByYear(newestFirst).map((g) => g.year)).toEqual([2026, 2025]);
    expect(GroupByYear(newestFirst)[0].entries.map((e) => e.month)).toEqual([6, 5]);
  });

  it("returns an empty list when there is no entry", () => {
    expect(GroupByYear([])).toEqual([]);
  });
});

describe("totalByYear", () => {
  it("adds the counts of each year for one class only, oldest year first", () => {
    const totals = totalByYear(ENTRIES, 1);

    expect(totals.map((t) => [t.year, t.breakfastCount, t.lunchCount, t.snackCount, t.eveningSnackCount])).toEqual([
      [2025, 5, 7, 9, 3],
      [2026, 7, 8, 9, 3],
    ]);
  });

  it("is empty for a class without entry", () => {
    expect(totalByYear(ENTRIES, 99)).toEqual([]);
  });
});

describe("sumCount", () => {
  it("adds the four counts of every row", () => {
    const sum = sumCount(totalByYear(ENTRIES, 1));

    expect([sum.breakfastCount, sum.lunchCount, sum.snackCount, sum.eveningSnackCount]).toEqual([12, 15, 18, 6]);
  });

  it("is zero for an empty list", () => {
    const sum = sumCount([]);

    expect([sum.breakfastCount, sum.lunchCount, sum.snackCount, sum.eveningSnackCount]).toEqual([0, 0, 0, 0]);
  });
});

describe("CountByClass", () => {
  it("counts the entries of each class", () => {
    // ENTRIES: three entries for class 1 and one for class 2
    expect(CountByClass(ENTRIES)).toEqual([
      { classId: 1, count: 3 },
      { classId: 2, count: 1 },
    ]);
  });

  it("lists only the classes that have an entry", () => {
    expect(CountByClass(ENTRIES.filter((e) => e.classId === 2))).toEqual([{ classId: 2, count: 1 }]);
  });

  it("is empty without any entry", () => {
    expect(CountByClass([])).toEqual([]);
  });
});

describe("lunchesByClass", () => {
  it("adds the lunches of every entry to the total of its class", () => {
    const entries = [
      entry(1, 1, 2026, 1, [0, 12, 0]),
      entry(2, 1, 2026, 2, [0, 3, 0]),
      entry(3, 3, 2026, 1, [0, 20, 0]),
    ];

    expect(lunchesByClass(entries)).toEqual([
      { classId: 1, count: 15 },
      { classId: 3, count: 20 },
    ]);
  });

  it("only counts lunches, not the other meals", () => {
    expect(lunchesByClass([entry(1, 1, 2026, 1, [100, 2, 100])])).toEqual([{ classId: 1, count: 2 }]);
  });

  it("is empty without any entry", () => {
    expect(lunchesByClass([])).toEqual([]);
  });
});
