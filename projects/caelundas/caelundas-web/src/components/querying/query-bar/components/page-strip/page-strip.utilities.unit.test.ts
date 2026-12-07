import { describe, expect, it } from "vitest";

import { getFirstPosition } from "./page-strip.utilities";

describe("page-strip utilities", () => {
  describe(getFirstPosition, () => {
    it("places the first row of a page in the whole list", () => {
      expect(
        getFirstPosition({ count: 4, number: 1, size: 25, total: 90 }),
      ).toBe(1);
      expect(
        getFirstPosition({ count: 4, number: 3, size: 25, total: 90 }),
      ).toBe(51);
    });

    it("gives none without a page", () => {
      expect(getFirstPosition(null)).toBeUndefined();
    });
  });
});
