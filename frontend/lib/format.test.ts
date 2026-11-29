import { describe, expect, it } from "vitest";
import { formatAriary, formatCount, formatPeriod } from "./format";

// Thousands and the unit are separated by no-break spaces: compare with plain spaces.
const plain = (text: string) => text.replace(/\s/g, " ");

describe("format", () => {
  it("writes a period as month name and year", () => {
    expect(formatPeriod(5, 2026)).toBe("Mai 2026");
    expect(formatPeriod(12, 2025)).toBe("Décembre 2025");
  });

  it("falls back to the month number when it is out of range", () => {
    expect(formatPeriod(13, 2026)).toBe("13 2026");
  });

  it("separates the thousands with a no-break space U+00A0", () => {
    expect(formatCount(1250000)).toBe("1\u00a0250\u00a0000");
    expect(formatAriary(2500)).toBe("2\u00a0500\u00a0Ar");
  });

  it("groups the thousands of counts and amounts", () => {
    expect(plain(formatCount(1250000))).toBe("1 250 000");
    expect(plain(formatAriary(12500))).toBe("12 500 Ar");
    expect(plain(formatAriary(0))).toBe("0 Ar");
  });
});
