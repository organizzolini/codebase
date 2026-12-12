import { describe, expect, it } from "vitest";

import { mergeClusters } from "./merge-clusters.utilities";

import type { LabelledVector } from "./cluster-affix-senses.types";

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

    it("returns nothing for nothing", () => {
      expect(mergeClusters([], 0.5)).toStrictEqual([]);
    });
  });
});
