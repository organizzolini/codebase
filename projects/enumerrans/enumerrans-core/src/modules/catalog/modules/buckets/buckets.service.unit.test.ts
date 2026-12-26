import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BELOW_ONE, BUCKETS, POWER_OF_TEN_STARTS } from "./buckets.constants";
import { BucketsService } from "./buckets.service";

import type { BucketDefinition, BucketSlug } from "../../catalog.types";

/** The bucket set with the given slug. */
function bucketOf(slug: BucketSlug): BucketDefinition {
  const bucket = BUCKETS.find((entry) => entry.slug === slug);
  if (bucket === undefined) throw new Error(`no bucket ${slug}`);
  return bucket;
}

describe(BucketsService, () => {
  let service: BucketsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(BucketsService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(BucketsService);

    expect(instance).toBeInstanceOf(BucketsService);
  });

  describe("bucketBoundsOf", () => {
    it.each([
      ["divisor-count-by-10", "0", { end: 10, start: 0 }],
      ["divisor-count-by-10", "20", { end: 30, start: 20 }],
      ["abundancy-by-0-1", "1-7", { end: 1.8, start: 1.7 }],
      ["abundancy-by-0-1", "1-0", { end: 1.1, start: 1 }],
      ["abundancy-by-0-1", "2-0", { end: 2.1, start: 2 }],
      ["abundancy-by-0-1", "10-0", { end: 10.1, start: 10 }],
      ["abundancy-by-0-5", "2-0", { end: 2.5, start: 2 }],
      ["abundancy-by-0-5", "1-5", { end: 2, start: 1.5 }],
      ["abundancy-by-1", "3", { end: 4, start: 3 }],
      ["divisor-sum-by-magnitude", "below-1", { end: 1 }],
      ["divisor-sum-by-magnitude", "1", { end: 11, start: 1 }],
      ["divisor-sum-by-magnitude", "11", { end: 101, start: 11 }],
      [
        "divisor-sum-by-magnitude",
        "10000001",
        { end: 100_000_001, start: 10_000_001 },
      ],
    ] as const)(
      "bounds %s from %s, excluding the end",
      (slug, start, bounds) => {
        expect(service.bucketBoundsOf(bucketOf(slug), start)).toStrictEqual(
          bounds,
        );
      },
    );

    it.each([
      ["divisor-count-by-10", "25"],
      ["divisor-count-by-10", "-10"],
      ["divisor-count-by-10", "020"],
      ["divisor-count-by-10", "20.0"],
      ["divisor-count-by-10", "2e1"],
      ["divisor-count-by-10", ""],
      ["divisor-count-by-10", "below-1"],
      ["divisor-count-by-10", "90071992547409900"],
      ["abundancy-by-0-1", "1.75"],
      ["abundancy-by-0-1", "1.70000000000000001"],
      ["abundancy-by-0-5", "1-7"],
      ["abundancy-by-0-5", "1.5"],
      ["abundancy-by-1", "1-5"],
      ["abundancy-by-1", "1-0"],
      ["abundancy-by-0-1", "1"],
      ["abundancy-by-0-5", "1"],
      ["abundancy-by-0-1", "01-0"],
      ["abundancy-by-0-1", "1-00"],
      ["abundancy-by-0-1", "1.0"],
      ["divisor-count-by-10", "20-0"],
      ["divisor-sum-by-magnitude", "0"],
      ["divisor-sum-by-magnitude", "10"],
      ["divisor-sum-by-magnitude", "12"],
      ["divisor-sum-by-magnitude", "111"],
      ["divisor-sum-by-magnitude", "10000000000000001"],
      ["abundancy-by-0-1", "1.70"],
      ["abundancy-by-1", "01"],
      ["abundancy-by-1", "+1"],
      ["abundancy-by-1", " 1"],
      ["abundancy-by-1", "1e1"],
      ["abundancy-by-1", "-1"],
      ["divisor-sum-by-magnitude", "01"],
      ["divisor-sum-by-magnitude", "+1"],
      ["divisor-sum-by-magnitude", " 1"],
      ["divisor-sum-by-magnitude", "1e1"],
      ["divisor-sum-by-magnitude", "-1"],
    ] as const)("finds no %s bucket starting at %j", (slug, start) => {
      expect(service.bucketBoundsOf(bucketOf(slug), start)).toBeUndefined();
    });
  });

  it("lays the powers of ten end to end, over one bucket below 1", () => {
    const magnitude = bucketOf("divisor-sum-by-magnitude");
    const bounds = POWER_OF_TEN_STARTS.map((start) =>
      service.bucketBoundsOf(
        magnitude,
        start === 0 ? BELOW_ONE : String(start),
      ),
    );

    expect(bounds.map((bound) => bound?.start ?? 0)).toStrictEqual([
      ...POWER_OF_TEN_STARTS,
    ]);
    expect(bounds.slice(0, -1).map((bound) => bound?.end)).toStrictEqual(
      POWER_OF_TEN_STARTS.slice(1),
    );
  });

  describe("bucketNameOf", () => {
    it.each([
      ["divisor-count-by-10", "20", "20–29"],
      ["abundancy-by-0-5", "1-5", "1.5–2"],
      ["abundancy-by-1", "1", "1–2"],
      ["divisor-sum-by-magnitude", "below-1", "Below 1"],
      ["divisor-sum-by-magnitude", "11", "11–100"],
      ["divisor-sum-by-magnitude", "1000001", "1,000,001–10,000,000"],
    ] as const)("names the %s bucket at %s as %s", (slug, start, name) => {
      expect(service.bucketNameOf(bucketOf(slug), start)).toBe(name);
    });

    it("names no bucket for a start off the step", () => {
      expect(
        service.bucketNameOf(bucketOf("divisor-count-by-10"), "25"),
      ).toBeUndefined();
    });
  });
});
