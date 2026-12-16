import { describe, expect, it } from "vitest";

import {
  add,
  centroidOf,
  centroidSimilarity,
  centroidsOf,
  dot,
  nearestCentroid,
} from "./centroid.utilities";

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
});
