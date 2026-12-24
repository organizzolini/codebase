import { describe, expect, it } from "vitest";

import {
  listTextOperators,
  toRangeBounds,
  toRangeRule,
} from "./move-menu.utilities";

describe("move menu utilities", () => {
  describe(listTextOperators, () => {
    it("leaves IS to the filters of an attribute that has them", () => {
      expect(
        listTextOperators({
          continuous: { kind: "text", operators: ["IS", "CONTAINS"] },
          discrete: {},
          name: "Parity",
          slug: "parity",
          strips: ["filter"],
        }),
      ).toStrictEqual(["CONTAINS"]);
    });
  });

  describe(toRangeRule, () => {
    it.each([
      [{ end: 5, start: 3 }, undefined],
      [{ end: 5, outside: true, start: 3 }, true],
      [{ outside: true, start: 3 }, true],
      [{}, undefined],
    ])("writes %j, and reads the same bounds back", (bounds, negated) => {
      const rule = toRangeRule("digits", bounds);

      expect(rule.negated).toBe(negated);
      expect(toRangeBounds(rule)).toStrictEqual(bounds);
    });
  });
});
