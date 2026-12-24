import { describe, expect, it } from "vitest";

import { BUCKETS, MEASURES, METRICS } from "@codebase/enumerrans-core";

import {
  bucketKeyOf,
  bucketRankSql,
  bucketSlugSql,
  columnsOf,
  measureSql,
  measuresReadBy,
  metricSql,
  sumSql,
} from "./grouping-sql.utilities";

import type { BucketDefinition } from "@codebase/enumerrans-core";

/** The bucket set named. */
function bucket(slug: string): BucketDefinition {
  const found = BUCKETS.find((candidate) => candidate.slug === slug);
  if (found === undefined) throw new Error(slug);

  return found;
}

describe("grouping SQL utilities", () => {
  describe(bucketRankSql, () => {
    it("steps a count with its remainder, never a division", () => {
      expect(bucketRankSql(bucket("divisor-count-by-10"))).toBe(
        `(n."divisor_count" - n."divisor_count" % 10)::bigint`,
      );
    });

    it("divides abundancy's integers, in tenths", () => {
      const x = `(n."abundancy_numerator" * 10)`;
      const y = `(n."abundancy_denominator" * 5)`;

      expect(bucketRankSql(bucket("abundancy-by-0-5"))).toBe(
        `((${x} - ${x} % ${y})::double precision / ${y})::bigint * 5`,
      );
    });

    it("compares powers of ten against bounds", () => {
      const sql = bucketRankSql(bucket("aliquot-sum-by-magnitude"));

      expect(sql).toContain(
        `when n."aliquot_sum" < 1 then 0 when n."aliquot_sum" < 11 then 1 when n."aliquot_sum" < 101 then 11 `,
      );
      expect(sql).not.toContain("log");
    });
  });

  describe(bucketSlugSql, () => {
    it.each(BUCKETS.map((candidate) => [candidate.slug, candidate] as const))(
      "names a null rank of %s other",
      (_, candidate) => {
        expect(bucketSlugSql(candidate)).toMatch(/^coalesce\(.*, 'other'\)$/);
      },
    );
  });

  describe("a fraction's heading", () => {
    it.each(["abundancy-by-0-1", "abundancy-by-0-5"])(
      "always spells the tenth of %s",
      (slug) => {
        expect(bucketSlugSql(bucket(slug))).toContain(
          `|| '-' || (g."rank" % 10)::text`,
        );
        expect(bucketSlugSql(bucket(slug))).not.toContain("% 10 = 0");
      },
    );

    it("never spells a tenth for width 1", () => {
      expect(bucketSlugSql(bucket("abundancy-by-1"))).not.toContain("'-'");
    });
  });

  describe(bucketKeyOf, () => {
    it.each([
      ["abundancy-by-0-1", "1-3", 13],
      ["abundancy-by-1", "2", 20],
      ["divisor-count-by-10", "20", 20],
      ["aliquot-sum-by-magnitude", "below-1", 0],
      ["aliquot-sum-by-magnitude", "101", 101],
      ["aliquot-length-by-10", "other", null],
    ])("keys %s from %s", (slug, start, key) => {
      expect(bucketKeyOf(bucket(slug), start)).toBe(key);
    });
  });

  describe("an invalid start", () => {
    it("is refused rather than keyed as another bucket", () => {
      expect(() => bucketKeyOf(bucket("divisor-count-by-10"), "15")).toThrow(
        new RangeError("No bucket of divisor-count-by-10 starts at 15."),
      );
    });
  });

  describe(columnsOf, () => {
    it("lists each column of n once", () => {
      expect(columnsOf(`n."prime" or n."unit" or not n."prime"`)).toStrictEqual(
        ["prime", "unit"],
      );
    });
  });

  describe(sumSql, () => {
    it("parts a measure over rows alike, whose sum is the measure", () => {
      const measure = MEASURES.find(({ slug }) => slug === "sum-aliquot-sum");
      if (measure === undefined) throw new Error("No measure");

      expect(sumSql(measure, "n")).toBe(
        `sum(n."aliquot_sum") as "sum-aliquot-sum"`,
      );
    });
  });

  describe(measureSql, () => {
    it("sums as a double, which no sum overflows", () => {
      const measure = MEASURES.find(({ slug }) => slug === "sum-aliquot-sum");
      if (measure === undefined) throw new Error("No measure");

      expect(measureSql(measure, `g."aliquot_sum"`)).toBe(
        `sum(g."aliquot_sum")::double precision as "sum-aliquot-sum"`,
      );
    });
  });

  describe(measuresReadBy, () => {
    it("lists only the measures over a column the metrics read", () => {
      const slugs = measuresReadBy(METRICS.slice(0, 1)).map(({ slug }) => slug);

      expect(slugs).toStrictEqual(["sum-divisor-sum"]);
    });
  });

  describe(metricSql, () => {
    it("divides doubles, null where the divisor is zero", () => {
      const [metric] = METRICS;
      if (metric === undefined) throw new Error("No metric");

      expect(metricSql(metric.expression)).toBe(
        `("sum-divisor-sum"::double precision / nullif("count"::double precision, 0))`,
      );
    });
  });
});
