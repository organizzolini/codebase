import { describe, expect, it } from "vitest";

import { referenceMerge } from "../../../../../testing/reference-clustering";
import {
  seededBlobs,
  seededRandom,
} from "../../../../../testing/seeded-vectors";

import { mergeClusters } from "./merge-clusters.utilities";

import type { LabelledVector } from "../../cluster-affix-senses.types";

/** One labelled unit vector per entry. */
function labelled(entries: [number, number[]][]): LabelledVector[] {
  return entries.map(([label, unit]) => ({ label, unit }));
}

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
