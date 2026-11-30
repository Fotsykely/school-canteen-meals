import { describe, expect, it } from "vitest";
import { nextPeriod, parseClassId, parseMonth, parseYear, resolvePeriod, resolveYear } from "./period";

const NOW = new Date(2026, 10, 28); // 28 November 2026

describe("period", () => {
  it("accepts only months from 1 to 12", () => {
    expect(parseMonth("1")).toBe(1);
    expect(parseMonth("12")).toBe(12);
    expect(parseMonth("0")).toBeNull();
    expect(parseMonth("13")).toBeNull();
    expect(parseMonth("abc")).toBeNull();
    expect(parseMonth(undefined)).toBeNull();
  });

  it("accepts only years between 2000 and 2050", () => {
    expect(parseYear("2026")).toBe(2026);
    expect(parseYear("1999")).toBeNull();
    expect(parseYear("2051")).toBeNull();
    expect(parseYear("20.5")).toBeNull();
  });

  it("falls back to the current month and year", () => {
    expect(resolvePeriod({}, NOW)).toEqual({ month: 11, year: 2026 });
    expect(resolvePeriod({ month: "x", year: "1500" }, NOW)).toEqual({ month: 11, year: 2026 });
  });

  it("reads the values of the query string, first one when repeated", () => {
    expect(resolvePeriod({ month: "5", year: "2024" }, NOW)).toEqual({ month: 5, year: 2024 });
    expect(resolveYear({ year: ["2023", "2024"] }, NOW)).toBe(2023);
  });

  it("keeps the default year inside the accepted range", () => {
    expect(resolveYear({}, new Date(2099, 0, 1))).toBe(2050);
  });
});

describe("parseClassId", () => {
  it("accepts a positive whole number", () => {
    expect(parseClassId("1")).toBe(1);
    expect(parseClassId("6")).toBe(6);
  });

  it("refuses zero, negative, decimal and non numeric values", () => {
    for (const raw of ["0", "-2", "1.5", "abc", ""]) {
      expect(parseClassId(raw), raw).toBeNull();
    }
    expect(parseClassId(undefined)).toBeNull();
  });

  it("refuses numbers larger than a 32-bit integer, which the API would reject", () => {
    expect(parseClassId("2147483647")).toBe(2147483647);
    expect(parseClassId("2147483648")).toBeNull();
  });

  it("gives the following month, moving to the next year after December", () => {
    expect(nextPeriod(5, 2026)).toEqual({ month: 6, year: 2026 });
    expect(nextPeriod(12, 2026)).toEqual({ month: 1, year: 2027 });
  });

  it("stays on December of the last accepted year", () => {
    expect(nextPeriod(12, 2050)).toEqual({ month: 12, year: 2050 });
  });
});
