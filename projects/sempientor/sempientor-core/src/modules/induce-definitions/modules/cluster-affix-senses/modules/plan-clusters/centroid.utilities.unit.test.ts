import { describe, expect, it } from "vitest";

import { referenceMerge } from "../../../../../../../testing/vectors/reference-clustering";
import {
  seededBlobs,
  seededRandom,
} from "../../../../../../../testing/vectors/seeded-vectors";

import {
  add,
  centroidOf,
  centroidSimilarity,
  centroidsOf,
  dot,
  mergeClusters,
  nearestCentroid,
} from "./centroid.utilities";

import type { LabelledVector } from "../../cluster-affix-senses.types";

/** One labelled unit vector per entry. */
function labelled(entries: [number, number[]][]): LabelledVector[] {
  return entries.map(([label, unit]) => ({ label, unit }));
}

describe("centroid utilities", () => {
  describe(dot, () => {
    it("sums products, a missing component counting as zero", () => {
      expect(dot([1, 2, 3, 4, 5, 6], [1, 1, 1, 1, 1, 1])).toBe(21);
      expect(dot([1, 2], [3, 4, 5])).toBe(11);
      expect(dot([1, 2, 3], [3, 4])).toBe(11);
    });
  });

  describe(dot, () => {
    it("sums whole groups of four and carries a remainder of one to three components", () => {
      expect(dot([1, 2, 3, 4], [4, 3, 2, 1])).toBe(20);
      expect(dot([1, 2, 3, 4, 5], [1, 1, 1, 1, 1])).toBe(15);
      expect(dot([1, 2, 3, 4, 5, 6, 7], [2, 2, 2, 2, 2, 2, 2])).toBe(56);
      expect(
        dot([1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 0, 1, 0, 1, 0, 1, 0, 2]),
      ).toBe(1 + 3 + 5 + 7 + 18);
    });

    it("reads only as far as the shorter vector, whichever side is shorter", () => {
      expect(dot([1, 2, 3, 4, 5, 6], [1, 1, 1, 1, 1])).toBe(15);
      expect(dot([2, 3], [1, 1, 1, 1, 1, 1])).toBe(5);
      expect(dot([], [1, 2])).toBe(0);
    });
  });

  describe(add, () => {
    it("pads the shorter vector with zeros", () => {
      expect(add([1, 2], [3])).toStrictEqual([4, 2]);
    });
  });

  describe(centroidOf, () => {
    it("keeps the label and the length of the sum", () => {
      expect(centroidOf(2, [3, 4])).toStrictEqual({
        label: 2,
        length: 5,
        sum: [3, 4],
      });
    });
  });

  describe(centroidSimilarity, () => {
    it("is the cosine, and zero when a centroid has no length", () => {
      expect(
        centroidSimilarity(centroidOf(0, [1, 0]), centroidOf(1, [1, 1])),
      ).toBeCloseTo(Math.SQRT1_2);
      expect(
        centroidSimilarity(centroidOf(0, [0, 0]), centroidOf(1, [1, 1])),
      ).toBe(0);
    });
  });

  describe(centroidsOf, () => {
    it("sums each label's vectors, in label order", () => {
      expect(
        centroidsOf([
          { label: 2, unit: [1, 0] },
          { label: 0, unit: [0, 1] },
          { label: 2, unit: [1, 0] },
        ]).map(({ label, sum }) => [label, sum]),
      ).toStrictEqual([
        [0, [0, 1]],
        [2, [2, 0]],
      ]);
    });
  });

  describe(nearestCentroid, () => {
    it("picks the most similar centroid, the lowest label on a tie, else the fallback", () => {
      const centroids = [centroidOf(3, [1, 0]), centroidOf(5, [1, 0])];

      expect(nearestCentroid([1, 0], centroids, 9).label).toBe(3);
      expect(nearestCentroid([1, 0], [], 9)).toStrictEqual({
        label: 9,
        similarity: Number.NEGATIVE_INFINITY,
      });
    });
  });

  describe("merge clusters utilities", () => {
    describe(mergeClusters, () => {
      it("merges the closest pair first, then the grown cluster into the lowest label", () => {
        const merged = mergeClusters(
          labelled([
            [0, [1, 0]],
            [1, [0.6, 0.8]],
            [2, [0, 1]],
          ]),
          0.3,
        );

        expect(merged.map(({ label }) => label)).toStrictEqual([0, 0, 0]);
      });

      it("leaves clusters apart above the threshold", () => {
        const merged = mergeClusters(
          labelled([
            [0, [1, 0]],
            [1, [0, 1]],
          ]),
          0.5,
        );

        expect(merged.map(({ label }) => label)).toStrictEqual([0, 1]);
      });

      it("merges the lowest pair first on a tie, then the grown cluster again", () => {
        const merged = mergeClusters(
          labelled([
            [0, [1, 0]],
            [1, [1, 0]],
            [2, [1, 0]],
            [3, [0, 1]],
          ]),
          0.9,
        );

        expect(merged.map(({ label }) => label)).toStrictEqual([0, 0, 0, 3]);
      });

      it("merges labels that are not contiguous, keeping the lowest", () => {
        const merged = mergeClusters(
          labelled([
            [5, [1, 0]],
            [9, [0.9, 0.1]],
            [20, [0, 1]],
          ]),
          0.9,
        );

        expect(merged.map(({ label }) => label)).toStrictEqual([5, 5, 20]);
      });

      it("merges the same pairs as a plain search of every pair, ties and all", () => {
        for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
          const vectors = seededBlobs({
            blobs: 4,
            dimensions: 5,
            perBlob: 10,
            seed,
            spread: 1.5,
          });
          const next = seededRandom(seed);
          const labels = vectors.map(() => 3 * Math.floor((next() + 1) * 10));

          for (const threshold of [-0.5, 0.2, 0.5, 0.8]) {
            expect(
              mergeClusters(
                vectors.map((unit, index) => ({
                  label: labels[index] ?? 0,
                  unit,
                })),
                threshold,
              ).map(({ label }) => label),
            ).toStrictEqual(referenceMerge(vectors, labels, threshold));
          }
        }
      });

      it("returns nothing for nothing", () => {
        expect(mergeClusters([], 0.5)).toStrictEqual([]);
      });
    });
  });
});
