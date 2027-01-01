import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useResultFormat } from "./use-result-format";

const { formatMeasure, formatValue, toIndent } = renderHook(() =>
  useResultFormat(),
).result.current;

describe("query-results utilities", () => {
  describe(toIndent, () => {
    it("indents by a step and a half rem a depth", () => {
      expect(toIndent(0)).toBe("0.5rem");
      expect(toIndent(2)).toBe("3.5rem");
      expect(toIndent(2, 1.25)).toBe("3rem");
    });
  });

  describe(formatMeasure, () => {
    it.each([
      [21_102, "21,102"],
      [-1234.567_89, "-1,234.5679"],
      [-0.000_01, "0"],
      [7 / 3, "2.3333"],
      [2, "2"],
      [null, "—"],
      [undefined, "—"],
    ])("writes %s as %s", (value, text) => {
      expect(formatMeasure(value)).toBe(text);
    });
  });

  describe(formatValue, () => {
    it.each([
      [1999, "1999"],
      [7 / 3, "2.3333"],
      [2, "2"],
      [null, "—"],
      [undefined, "—"],
    ])("writes %s as %s", (value, text) => {
      expect(formatValue(value)).toBe(text);
    });
  });
});
