import { describe, expect, it } from "vitest";

import { chosenSlugsOf, headingOf, totalOf } from "./numbers-query.utilities";

describe("numbers query utilities", () => {
  describe(chosenSlugsOf, () => {
    it.each<[string, string, string[], string[] | undefined]>([
      ["none of its own", "primality", ["abundance/weird"], []],
      [
        "values in the attribute's order, other last",
        "abundance",
        ["abundance/other", "abundance/abundant", "abundance/deficient"],
        ["deficient", "abundant", "other"],
      ],
      [
        "buckets in their order",
        "divisor-count-by-10",
        [
          "divisor-count-by-10/other",
          "divisor-count-by-10/20",
          "divisor-count-by-10/10",
        ],
        ["10", "20", "other"],
      ],
      [
        "only a disabled value",
        "near-miss-type",
        ["near-miss-type/quasi-perfect"],
        undefined,
      ],
    ])("lists %s", (_what, level, chosen, slugs) => {
      expect(chosenSlugsOf(level, chosen)).toStrictEqual(slugs);
    });
  });

  describe(headingOf, () => {
    it("parts a heading into its level and slug", () => {
      expect(headingOf("primality/prime")).toStrictEqual({
        field: "primality",
        value: "prime",
      });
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
