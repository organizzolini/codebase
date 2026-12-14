import { describe, expect, it } from "vitest";

import {
  headingsOf,
  measureName,
  measuresOf,
  metricsOf,
  metricValue,
} from "./levels-headings.utilities";

import type { HeadingLabel } from "./levels.types";
import type { BitmapHeading } from "@codebase/persistence";

const MEAN = metricsOf(["mean-divisor-sum"]);

const label = (overrides: Partial<HeadingLabel>): HeadingLabel => ({
  end: null,
  group: "g",
  name: null,
  note: null,
  slug: "s",
  start: null,
  value: null,
  ...overrides,
});

const heading = (
  slug: string,
  measures: Record<string, null | number> = {},
): BitmapHeading => ({
  count: 4,
  filter: { group: "g", slug },
  measures,
});

describe("enumerunt-api headings", () => {
  describe(measuresOf, () => {
    it("asks for each measure a metric reads once, count as a count", () => {
      expect(
        measuresOf(metricsOf(["mean-divisor-sum", "mean-aliquot-sum"])),
      ).toStrictEqual([
        { aggregate: "count", name: "count" },
        { aggregate: "sum", column: "aliquot_sum", name: "sum_aliquot_sum" },
        { aggregate: "sum", column: "divisor_sum", name: "sum_divisor_sum" },
      ]);
    });

    it("asks for nothing without metrics", () => {
      expect(measuresOf([])).toStrictEqual([]);
    });
  });

  describe(measureName, () => {
    it("writes a slug as an identifier", () => {
      expect(measureName("sum-divisor-sum")).toBe("sum_divisor_sum");
    });
  });

  describe(metricsOf, () => {
    it("names an unknown metric NOT_FOUND", () => {
      expect(() => metricsOf(["no-such-metric"])).toThrow(/no-such-metric/);
    });
  });

  describe(metricValue, () => {
    const [mean] = MEAN;
    const expression = mean?.expression ?? {
      kind: "measure",
      measure: "count",
    };

    it("divides the total by the count", () => {
      expect(metricValue(expression, { count: 4, sum_divisor_sum: 10 })).toBe(
        2.5,
      );
    });

    it("is null for a zero divisor", () => {
      expect(
        metricValue(expression, { count: 0, sum_divisor_sum: 0 }),
      ).toBeNull();
    });

    it("is null when a total is null or absent", () => {
      expect(
        metricValue(expression, { count: 4, sum_divisor_sum: null }),
      ).toBeNull();
      expect(metricValue(expression, { count: 4 })).toBeNull();
    });
  });

  describe(headingsOf, () => {
    it("names a heading by its tag, its value, or its range, and carries the note", () => {
      const headings = headingsOf(
        [heading("a"), heading("b"), heading("c"), heading("d")],
        [
          label({ name: "Abundant", note: "More.", slug: "a" }),
          label({ slug: "b", value: 6 }),
          label({ end: 2, slug: "c", start: 1.5 }),
        ],
        [],
      );

      expect(headings.map(({ name }) => name)).toStrictEqual([
        "Abundant",
        "6",
        "1.5–2",
        "d",
      ]);
      expect(headings.map(({ note }) => note)).toStrictEqual([
        "More.",
        null,
        null,
        null,
      ]);
      expect(headings[0]?.filter).toBe("g/a");
    });

    it("computes each metric from the heading's measures", () => {
      const [first] = headingsOf(
        [heading("a", { count: 4, sum_divisor_sum: 10 })],
        [],
        MEAN,
      );

      expect(first?.metrics).toStrictEqual([
        { slug: "mean-divisor-sum", value: 2.5 },
      ]);
    });
  });
});
