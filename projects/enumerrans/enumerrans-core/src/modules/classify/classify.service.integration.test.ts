import { createHash } from "node:crypto";

import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { FIXTURE_TAGS, readValues } from "../../../testing/classify.fixtures";
import { DivisorsService } from "../divisors/divisors.service";
import { SievesService } from "../sieves/sieves.service";

import { ClassifyService } from "./classify.service";

import type { RangeContext, TagSlug } from "./classify.types";

const MAX = 10_000;

// The catalog sweep took 96 s on a passing CI run, against seconds on a laptop.
const TIMEOUT = 300_000;

let context: RangeContext;

let tagsByN: ReadonlySet<TagSlug>[];

/** The integers 1 to MAX that carry a tag, read from the precomputed tag sets. */
function taggedBy(tag: TagSlug): number[] {
  return tagsByN.flatMap((tags, index) => (tags.has(tag) ? [index + 1] : []));
}

// Counts published apart from this code; semi-perfect is abundant plus perfect less weird.
const COUNTS_TO_A_MILLION: [TagSlug, number][] = [
  ["deficient", 752_451], // OEIS A303736
  ["perfect", 4], // OEIS A000396
  ["multi-perfect", 9], // OEIS A007691, without 1
  ["near-perfect", 45], // OEIS A181595 b-file
  ["abundant", 247_545], // the rest
  ["primitive-abundant", 1734], // OEIS A071395 b-file
  ["weird", 1765], // OEIS A006037 b-file
  ["semi-perfect", 245_784],
  ["untouchable", 150_232], // OEIS A057978
  ["highly-composite", 38], // OEIS A002182 b-file
  ["superabundant", 31], // OEIS A004394 b-file
  ["colossally-abundant", 10], // OEIS A004490 b-file
  ["harmonic", 31], // OEIS A001599 b-file
];

describe(ClassifyService, () => {
  let service: ClassifyService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ClassifyService, {
      providers: [DivisorsService, SievesService],
    }));
  });

  describe("classify", () => {
    describe("over n = 1 to 10000", () => {
      beforeAll(() => {
        context = service.createRangeContext(MAX);
        tagsByN = Array.from({ length: MAX }, (_, index) =>
          service.classify(BigInt(index + 1), context),
        );
      }, TIMEOUT);

      it("tags every number as the trial-division search did", () => {
        const lines = tagsByN.map(
          (tags, index) => `${index + 1}:${[...tags].toSorted().join(",")}`,
        );

        // Taken from the code that factorized each number on its own.
        expect(
          createHash("sha256").update(lines.join("\n")).digest("base64"),
        ).toBe("Iq8gAXREAoiE6SqrtbBY66dFXQ0pMp2YfEWYuXnhaRQ=");
      });

      it.each(FIXTURE_TAGS)(
        "tags %s as its full OEIS sequence",
        (tag, fixture) => {
          expect(taggedBy(tag)).toStrictEqual(readValues(fixture));
        },
        TIMEOUT,
      );
    });

    describe("over n = 1 to 1000000", () => {
      const counts = new Map<TagSlug, number>();
      let million: RangeContext;

      beforeAll(() => {
        million = service.createRangeContext(1_000_000);
        for (let n = 1n; n <= 1_000_000n; n++) {
          for (const tag of service.classify(n, million)) {
            counts.set(tag, (counts.get(tag) ?? 0) + 1);
          }
        }
      }, TIMEOUT);

      it.each(COUNTS_TO_A_MILLION)("tags %s %d times", (tag, count) => {
        expect(counts.get(tag)).toBe(count);
      });

      it.each([
        [1000, "magnitude-1000-9999"],
        [9999, "magnitude-1000-9999"],
        [10_000, "magnitude-10000-99999"],
        [99_999, "magnitude-10000-99999"],
        [100_000, "magnitude-100000-999999"],
        [999_999, "magnitude-100000-999999"],
        [1_000_000, "magnitude-1000000-9999999"],
      ])("tags %d as %s", (n, expected) => {
        const tags = [...service.classify(BigInt(n), million)];

        expect(tags.filter((tag) => tag.startsWith("magnitude"))).toStrictEqual(
          [expected],
        );
      });

      it("throws a RangeError above the largest magnitude", () => {
        const beyond = { ...million, max: 10_000_000 };

        expect(() => service.classify(10_000_000n, beyond)).toThrow(
          /magnitude/,
        );
      });
    });
  });
});
