import { describe, expect, it } from "vitest";

import { readTexts, toValue } from "./filter-value-editor.utilities";

describe("filter-value-editor utilities", () => {
  describe(readTexts, () => {
    it("fills one input from a single value and two from a range", () => {
      expect(readTexts(5, 1)).toStrictEqual(["5"]);
      expect(readTexts([1, 9], 2)).toStrictEqual(["1", "9"]);
    });

    it("leaves an input blank when its end is missing", () => {
      expect(readTexts(undefined, 1)).toStrictEqual([""]);
      expect(readTexts([1], 2)).toStrictEqual(["1", ""]);
      expect(readTexts([null, 2], 2)).toStrictEqual(["", "2"]);
    });
  });

  describe(toValue, () => {
    it("reads a number input as a number and any other as its text", () => {
      expect(toValue("12", "number")).toBe(12);
      expect(toValue("12", "text")).toBe("12");
      expect(toValue("2026-03-01", "date")).toBe("2026-03-01");
    });

    it("reads a blank as nothing and an unreadable number as its text", () => {
      expect(toValue("  ", "number")).toBeNull();
      expect(toValue("x", "number")).toBe("x");
    });
  });
});
