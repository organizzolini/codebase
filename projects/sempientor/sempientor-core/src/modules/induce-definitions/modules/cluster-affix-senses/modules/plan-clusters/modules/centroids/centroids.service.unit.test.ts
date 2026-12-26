import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CentroidsService } from "./centroids.service";

import type { LabelledVector } from "../../../../cluster-affix-senses.types";

/** The most similar pair of cluster sums, the lowest labels first on a tie. */
function closest(
  vectors: readonly (readonly number[])[],
  labels: readonly number[],
): undefined | { left: number; right: number; similarity: number } {
  const sorted = [...sums(vectors, labels).entries()].toSorted(
    ([left], [right]) => left - right,
  );
  let best: undefined | { left: number; right: number; similarity: number };

  for (const [at, [left, leftSum]] of sorted.entries()) {
    for (const [right, rightSum] of sorted.slice(at + 1)) {
      const similarity = cosine(leftSum, rightSum);

      if (best === undefined || similarity > best.similarity) {
        best = { left, right, similarity };
      }
    }
  }

  return best;
}

/** The cosine of two vectors, zero when either has no length. */
function cosine(left: readonly number[], right: readonly number[]): number {
  let total = 0;
  let leftSquares = 0;
  let rightSquares = 0;

  for (const [index, value] of left.entries()) {
    total += value * (right[index] ?? 0);
    leftSquares += value * value;
  }

  for (const value of right) {
    rightSquares += value * value;
  }

  const length = Math.sqrt(leftSquares) * Math.sqrt(rightSquares);

  return length === 0 ? 0 : total / length;
}

/** One labelled unit vector per entry. */
function labelled(entries: [number, number[]][]): LabelledVector[] {
  return entries.map(([label, unit]) => ({ label, unit }));
}

/** Merges the closest pair of cluster sums while one reaches `threshold`; returns each vector's label. */
function referenceMerge(
  vectors: readonly (readonly number[])[],
  labels: readonly number[],
  threshold: number,
): number[] {
  let current = [...labels];

  for (;;) {
    const pair = closest(vectors, current);

    if (pair === undefined || pair.similarity < threshold) {
      return current;
    }

    current = current.map((label) =>
      label === pair.right ? pair.left : label,
    );
  }
}

/** Vectors scattered around seeded centers: `spread` of 1 puts each at about 45 degrees. */
function seededBlobs(options: {
  blobs: number;
  dimensions: number;
  perBlob: number;
  seed: number;
  spread: number;
}): number[][] {
  const { blobs, dimensions, perBlob, seed, spread } = options;
  const centerNext = seededRandom(seed);
  const centers = Array.from({ length: blobs }, () =>
    Array.from({ length: dimensions }, () => centerNext()),
  );
  const next = seededRandom(seed + 1);

  return centers.flatMap((center) =>
    Array.from({ length: perBlob }, () =>
      center.map((value) => value + next() * spread),
    ),
  );
}

/** A deterministic generator of numbers in minus one to one, from a seed. */
function seededRandom(seed: number): () => number {
  let state = seed;

  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;

    return (state / 4_294_967_296) * 2 - 1;
  };
}

/** The sum of each label's vectors, by label. */
function sums(
  vectors: readonly (readonly number[])[],
  labels: readonly number[],
): Map<number, number[]> {
  const result = new Map<number, number[]>();

  for (const [index, vector] of vectors.entries()) {
    const sum = result.get(labels[index] ?? 0) ?? [];

    for (const [at, value] of vector.entries()) {
      sum[at] = (sum[at] ?? 0) + value;
    }

    result.set(labels[index] ?? 0, sum);
  }

  return result;
}

describe(CentroidsService, () => {
  let service: CentroidsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(CentroidsService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CentroidsService);

    expect(instance).toBeInstanceOf(CentroidsService);
  });

  describe("dot", () => {
    it("sums products, a missing component counting as zero", () => {
      expect(service.dot([1, 2, 3, 4, 5, 6], [1, 1, 1, 1, 1, 1])).toBe(21);
      expect(service.dot([1, 2], [3, 4, 5])).toBe(11);
      expect(service.dot([1, 2, 3], [3, 4])).toBe(11);
    });

    it("sums whole groups of four and carries a remainder of one to three components", () => {
      expect(service.dot([1, 2, 3, 4], [4, 3, 2, 1])).toBe(20);
      expect(service.dot([1, 2, 3, 4, 5], [1, 1, 1, 1, 1])).toBe(15);
      expect(service.dot([1, 2, 3, 4, 5, 6, 7], [2, 2, 2, 2, 2, 2, 2])).toBe(
        56,
      );
      expect(
        service.dot([1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 0, 1, 0, 1, 0, 1, 0, 2]),
      ).toBe(1 + 3 + 5 + 7 + 18);
    });

    it("reads only as far as the shorter vector, whichever side is shorter", () => {
      expect(service.dot([1, 2, 3, 4, 5, 6], [1, 1, 1, 1, 1])).toBe(15);
      expect(service.dot([2, 3], [1, 1, 1, 1, 1, 1])).toBe(5);
      expect(service.dot([], [1, 2])).toBe(0);
    });
  });

  describe("add", () => {
    it("pads the shorter vector with zeros", () => {
      expect(service.add([1, 2], [3])).toStrictEqual([4, 2]);
    });
  });

  describe("centroidOf", () => {
    it("keeps the label and the length of the sum", () => {
      expect(service.centroidOf(2, [3, 4])).toStrictEqual({
        label: 2,
        length: 5,
        sum: [3, 4],
      });
    });
  });

  describe("centroidSimilarity", () => {
    it("is the cosine, and zero when a centroid has no length", () => {
      expect(
        service.centroidSimilarity(
          service.centroidOf(0, [1, 0]),
          service.centroidOf(1, [1, 1]),
        ),
      ).toBeCloseTo(Math.SQRT1_2);
      expect(
        service.centroidSimilarity(
          service.centroidOf(0, [0, 0]),
          service.centroidOf(1, [1, 1]),
        ),
      ).toBe(0);
    });
  });

  describe("centroidsOf", () => {
    it("sums each label's vectors, in label order", () => {
      expect(
        service
          .centroidsOf([
            { label: 2, unit: [1, 0] },
            { label: 0, unit: [0, 1] },
            { label: 2, unit: [1, 0] },
          ])
          .map(({ label, sum }) => [label, sum]),
      ).toStrictEqual([
        [0, [0, 1]],
        [2, [2, 0]],
      ]);
    });
  });

  describe("nearestCentroid", () => {
    it("picks the most similar centroid, the lowest label on a tie, else the fallback", () => {
      const centroids = [
        service.centroidOf(3, [1, 0]),
        service.centroidOf(5, [1, 0]),
      ];

      expect(service.nearestCentroid([1, 0], centroids, 9).label).toBe(3);
      expect(service.nearestCentroid([1, 0], [], 9)).toStrictEqual({
        label: 9,
        similarity: Number.NEGATIVE_INFINITY,
      });
    });
  });

  describe("mergeClusters", () => {
    it("merges the closest pair first, then the grown cluster into the lowest label", () => {
      const merged = service.mergeClusters(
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
      const merged = service.mergeClusters(
        labelled([
          [0, [1, 0]],
          [1, [0, 1]],
        ]),
        0.5,
      );

      expect(merged.map(({ label }) => label)).toStrictEqual([0, 1]);
    });

    it("merges the lowest pair first on a tie, then the grown cluster again", () => {
      const merged = service.mergeClusters(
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
      const merged = service.mergeClusters(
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
            service
              .mergeClusters(
                vectors.map((unit, index) => ({
                  label: labels[index] ?? 0,
                  unit,
                })),
                threshold,
              )
              .map(({ label }) => label),
          ).toStrictEqual(referenceMerge(vectors, labels, threshold));
        }
      }
    });

    it("returns nothing for nothing", () => {
      expect(service.mergeClusters([], 0.5)).toStrictEqual([]);
    });
  });
});
