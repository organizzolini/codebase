import { describe, expect, it } from "vitest";

import { headingsOf, metricsOf } from "./levels.utilities";

import type { LevelRow } from "../numbers-query/numbers-query.types";

const row = (slug: null | string, extra: Partial<LevelRow> = {}): LevelRow => ({
  count: 4,
  slug,
  total: 9,
  ...extra,
});

describe("enumerrans-api headings", () => {
  describe(metricsOf, () => {
    it("names an unknown metric NOT_FOUND", () => {
      expect(() => metricsOf(["no-such-metric"])).toThrow(/no-such-metric/);
    });
  });

  describe(headingsOf, () => {
    it("names a branch's child from its tag, with its note, and Other", () => {
      const headings = headingsOf(
        [row("prime"), row("other")],
        "primality",
        [],
      );

      expect(headings.map(({ filter, name }) => [filter, name])).toStrictEqual([
        ["primality/prime", "Prime"],
        ["primality/other", "Other"],
      ]);
      expect(headings[0]?.note).toContain("greater than 1");
      expect(headings[1]?.note).toBeNull();
    });

    it("names a bucket by its bounds, and the numbers in none Other", () => {
      const headings = headingsOf(
        [row("1-5"), row("other")],
        "abundancy-by-0-5",
        [],
      );

      expect(headings.map(({ name, note }) => [name, note])).toStrictEqual([
        ["1.5–2", null],
        ["Other", null],
      ]);
    });

    it("carries each metric asked from its column, in order", () => {
      const [first] = headingsOf(
        [
          row("prime", {
            "mean-aliquot-sum": null,
            "mean-divisor-sum": 2.5,
          }),
        ],
        "primality",
        metricsOf(["mean-divisor-sum", "mean-aliquot-sum"]),
      );

      expect(first?.metrics).toStrictEqual([
        { slug: "mean-divisor-sum", value: 2.5 },
        { slug: "mean-aliquot-sum", value: null },
      ]);
    });

    it("holds no heading for the one row of an empty page", () => {
      expect(
        headingsOf([row(null, { count: null })], "primality", []),
      ).toStrictEqual([]);
    });
  });
});
