import { describe, expect, it } from "vitest";

import { compareText } from "./natural-order.utilities";

describe("natural order utilities", () => {
  describe(compareText, () => {
    it("orders by code unit, negative, zero or positive", () => {
      expect.hasAssertions();

      expect(compareText("a", "b")).toBe(-1);
      expect(compareText("b", "a")).toBe(1);
      expect(compareText("a", "a")).toBe(0);
    });
  });
});
