import { describe, expect, it } from "vitest";

import { BUCKETS, MEASURES, METRICS } from "@codebase/enumerrans-core";
import { QuerySqlBinder } from "@codebase/persistence";

import {
  boundsAt,
  branchStorage,
  bucketKeyOf,
  bucketRankSql,
  bucketSlugSql,
  bucketStorage,
  carriedTagsOf,
  columnOf,
  fieldStorage,
  measuresReadBy,
  metricOf,
  metricSql,
  tagColumnOf,
} from "./numbers-map.utilities";

import type { BucketDefinition } from "@codebase/enumerrans-core";
import type { QuerySqlStorage } from "@codebase/persistence";

/** The bucket set named. */
function bucket(slug: string): BucketDefinition {
  const found = BUCKETS.find((candidate) => candidate.slug === slug);
  if (found === undefined) throw new Error(slug);

  return found;
}

/** The condition a custom storage puts on values. */
async function conditionOf(
  storage: QuerySqlStorage,
  values: readonly string[],
  binder = new QuerySqlBinder(),
): Promise<string> {
  if (storage.kind !== "custom") throw new Error(storage.kind);
  const { filter } = storage;

  return filter({ field: "", operator: "is", values }, binder);
}

/** A branch's flags, each tag read from its own column. */
function flags(branch: string): Extract<QuerySqlStorage, { kind: "flags" }> {
  const storage = branchStorage(branch, (tag) => [tag]);
  if (storage.kind !== "flags") throw new Error(storage.kind);

  return storage;
}

describe("numbers map utilities", () => {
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

  describe(bucketStorage, () => {
    it("keeps its buckets short of their ends, and other as no value", async () => {
      expect.hasAssertions();

      const binder = new QuerySqlBinder();

      await expect(
        conditionOf(
          bucketStorage(bucket("divisor-count-by-10")),
          ["10", "other"],
          binder,
        ),
      ).resolves.toBe(
        `((n."divisor_count" >= $1::text::bigint and not (n."divisor_count" >= $2::text::bigint)) or n."divisor_count" is null)`,
      );
      expect(binder.parameters).toStrictEqual([10, 20]);
    });
  });

  describe(fieldStorage, () => {
    it("includes both ends of its range", async () => {
      expect.hasAssertions();

      await expect(
        conditionOf(fieldStorage("divisor_sum"), ["2", "3"]),
      ).resolves.toBe(
        `(n."divisor_sum" >= $1::text::bigint and n."divisor_sum" <= $2::text::bigint)`,
      );
    });
  });

  describe(branchStorage, () => {
    it("reads a column of `n` per tag below the branch", () => {
      expect(flags("abundance").columnOf("weird")).toBe(`(n."weird")`);
      expect(() => flags("abundance").columnOf("prime")).toThrow(RangeError);
    });

    it("keeps a carried branch's own numbers as other, no other's", () => {
      expect(flags("prime").other).toMatch(/^\(n\."prime" and not \(/);
      expect(flags("primality")).not.toHaveProperty("other");
    });

    it("lists no disabled child", () => {
      expect(flags("near-misses").values).not.toContain("quasi-perfect");
    });
  });

  describe(carriedTagsOf, () => {
    it("reads a branch no number carries from its children, but not a disabled one", () => {
      expect(carriedTagsOf("divisor-averages")).toStrictEqual([
        "harmonic",
        "sublime",
      ]);
      expect(carriedTagsOf("near-misses")).toStrictEqual([
        "almost-perfect",
        "near-perfect",
      ]);
    });

    it("reads a carried branch and a tag with no children themselves", () => {
      expect(carriedTagsOf("multi-perfect")).toStrictEqual(["multi-perfect"]);
      expect(carriedTagsOf("prime")).toStrictEqual(["prime"]);
    });
  });

  describe(boundsAt, () => {
    it("answers the bounds of the bucket starting there", () => {
      expect(boundsAt(bucket("divisor-count-by-10"), "20")).toStrictEqual({
        end: 30,
        start: 20,
      });
    });

    it("refuses a start no bucket has", () => {
      expect(() => boundsAt(bucket("divisor-count-by-10"), "25")).toThrow(
        new RangeError("No bucket of divisor-count-by-10 starts at 25."),
      );
    });
  });

  describe(columnOf, () => {
    it("is the column of the bucket set's field", () => {
      expect(columnOf(bucket("divisor-count-by-10"))).toBe("divisor_count");
    });
  });

  describe(tagColumnOf, () => {
    it("spells a tag's slug as its column", () => {
      expect(tagColumnOf("magnitude-1-10")).toBe("magnitude_1_10");
    });
  });

  describe(measuresReadBy, () => {
    it("lists only the measures over a column the metrics read", () => {
      const slugs = measuresReadBy(METRICS.slice(0, 1)).map(({ slug }) => slug);

      expect(slugs).toStrictEqual(["sum-divisor-sum"]);
    });
  });

  describe(metricOf, () => {
    it("parts a metric into its measures over a record", () => {
      const metric = METRICS.find(({ slug }) => slug === "mean-aliquot-sum");
      const measure = MEASURES.find(({ slug }) => slug === "sum-aliquot-sum");
      if (metric === undefined || measure === undefined) throw new Error("No");

      expect(metricOf(metric)).toStrictEqual({
        measures: [
          {
            aggregate: measure.aggregate,
            name: "sum-aliquot-sum",
            sql: `n."aliquot_sum"`,
          },
        ],
        slug: "mean-aliquot-sum",
        sql: metricSql(metric.expression),
      });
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
