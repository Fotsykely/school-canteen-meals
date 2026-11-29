import { describe, expect, it } from "vitest";
import { parseCount, readText } from "./form-data";

describe("parseCount", () => {
  it("accepts zero and positive whole numbers", () => {
    expect(parseCount("0")).toBe(0);
    expect(parseCount("120")).toBe(120);
    expect(parseCount(" 7 ")).toBe(7);
  });

  it("refuses empty, negative, decimal and non numeric values", () => {
    for (const raw of ["", "  ", "-1", "1.5", "1,5", "abc", "1e3"]) {
      expect(parseCount(raw), raw).toBeNull();
    }
  });

  it("refuses numbers too large for a 32-bit integer", () => {
    expect(parseCount("999999999")).toBe(999999999);
    expect(parseCount("1000000000")).toBeNull();
  });
});

describe("readText", () => {
  it("returns the text of a field, or an empty string when it is missing", () => {
    const formData = new FormData();
    formData.set("month", "5");

    expect(readText(formData, "month")).toBe("5");
    expect(readText(formData, "year")).toBe("");
  });
});
