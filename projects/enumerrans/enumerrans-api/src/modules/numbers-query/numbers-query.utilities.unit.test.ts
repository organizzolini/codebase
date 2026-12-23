import { describe, expect, it } from "vitest";

import { directionOf, totalOf } from "./numbers-query.utilities";

describe("numbers query utilities", () => {
  describe(directionOf, () => {
    it.each([
      ["ascending", "asc"],
      ["descending", "desc"],
    ] as const)("writes %s as %s", (order, direction) => {
      expect(directionOf({ order })).toBe(direction);
    });
  });

  describe(totalOf, () => {
    it("reads the total every row of a statement repeats", () => {
      expect(totalOf([{ total: 25 }, { total: 25 }])).toBe(25);
    });

    it("counts nothing when no row answers", () => {
      expect(totalOf([])).toBe(0);
    });
  });
});
