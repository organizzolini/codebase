import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useResultFormat } from "./use-result-format";

const { formatValue, toIndent } = renderHook(() => useResultFormat()).result
  .current;

describe("query-results utilities", () => {
  describe(toIndent, () => {
    it("indents by a step and a half rem a depth", () => {
      expect(toIndent(0)).toBe("0.5rem");
      expect(toIndent(2)).toBe("3.5rem");
    });
  });

  describe(formatValue, () => {
    it.each([
      [7 / 3, "2.3333"],
      [2, "2"],
      [null, "—"],
      [undefined, "—"],
    ])("writes %s as %s", (value, text) => {
      expect(formatValue(value)).toBe(text);
    });
  });
});
