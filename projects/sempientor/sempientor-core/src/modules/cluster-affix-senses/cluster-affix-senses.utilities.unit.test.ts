import { describe, expect, it } from "vitest";

import {
  clusterVectors,
  induceClusters,
  unitVector,
} from "./cluster-affix-senses.utilities";

import type { EmbeddedSense } from "./cluster-affix-senses.types";

/** Largest time the scale test allows, safe on a CI runner several times slower than local. */
const MAXIMUM_SCALE_SECONDS = 60;

/** Vitest's own limit for the scale test, above the time it allows. */
const SCALE_TEST_TIMEOUT_MS = 180_000;

/** Pseudo-random vectors from a seed: noise of size `noise` around the first axis scaled by `shared`. */
function seededVectors(options: {
  count: number;
  dimensions: number;
  noise?: number;
  seed: number;
  shared?: number;
}): number[][] {
  const { count, dimensions, noise = 1, seed, shared = 0 } = options;
  let state = seed;
  const next = (): number => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;

    return (state / 4_294_967_296) * 2 - 1;
  };

  return Array.from({ length: count }, () =>
    Array.from(
      { length: dimensions },
      (_, index) => (index === 0 ? shared : 0) + next() * noise,
    ),
  );
}

/** A sense of a word, in the plane of the first two axes. */
function sense(
  senseId: string,
  wordId: string,
  position: number,
  vector: number[],
): EmbeddedSense {
  return { position, senseId, vector, wordId };
}

describe("cluster affix senses utilities", () => {
  describe(unitVector, () => {
    it("scales a vector to length one and leaves zero alone", () => {
      expect(unitVector([3, 4])).toStrictEqual([0.6, 0.8]);
      expect(unitVector([0, 0])).toStrictEqual([0, 0]);
    });
  });

  describe(clusterVectors, () => {
    it("separates directions and groups what points the same way", () => {
      const groups = clusterVectors(
        [
          [1, 0],
          [0, 1],
          [2, 0.1],
          [0.1, 3],
        ],
        0.7,
      );

      expect(groups).toStrictEqual([
        [0, 2],
        [1, 3],
      ]);
    });

    it("returns nothing for nothing", () => {
      expect(clusterVectors([], 0.5)).toStrictEqual([]);
    });

    it("joins at exactly the threshold and parts just above it", () => {
      const orthogonal = [
        [1, 0],
        [0, 1],
      ];

      expect(clusterVectors(orthogonal, 0)).toStrictEqual([[0, 1]]);
      expect(clusterVectors(orthogonal, 0.0001)).toStrictEqual([[0], [1]]);
    });

    it("merges clusters whose centroids end up at the threshold", () => {
      // The second vector is too far from the first to join it, so it leads a
      // cluster the third joins; their centroids then sit at cosine 0.7071.
      const groups = clusterVectors(
        [
          [1, 0],
          [0.6, 0.8],
          [0.8, 0.6],
        ],
        0.7,
      );

      expect(groups).toStrictEqual([[0, 1, 2]]);
    });

    it("counts a missing dimension as zero, whichever vector is shorter", () => {
      expect(clusterVectors([[1], [1, 0], [0, 1]], 0.7)).toStrictEqual([
        [0, 1],
        [2],
      ]);
      expect(clusterVectors([[1, 0], [1]], 0.7)).toStrictEqual([[0, 1]]);
      expect(clusterVectors([[0, 1], [1], [1, 0]], 0.7)).toStrictEqual([
        [0],
        [1, 2],
      ]);
    });

    it("keeps a zero vector apart from every other at a positive threshold", () => {
      expect(
        clusterVectors(
          [
            [0, 0],
            [0, 0],
            [1, 0],
          ],
          0.5,
        ),
      ).toStrictEqual([[0, 1], [2]]);
    });

    it("stops after the passes it is given", () => {
      expect(
        clusterVectors(
          [
            [1, 0],
            [0, 1],
          ],
          0.5,
          0,
        ),
      ).toStrictEqual([[0], [1]]);
    });

    it("gives the same groups for the same input every time", () => {
      const vectors = Array.from({ length: 40 }, (_, index) => [
        Math.cos(index),
        Math.sin(index * 3),
        (index % 5) - 2,
      ]);

      expect(clusterVectors(vectors, 0.8)).toStrictEqual(
        clusterVectors(vectors, 0.8),
      );
    });

    it(
      "clusters thousands of high-dimension vectors in seconds, the same way every time",
      () => {
        const vectors = seededVectors({
          count: 2500,
          dimensions: 1024,
          seed: 7,
        });
        const started = performance.now();
        const groups = clusterVectors(vectors, 0.7);
        const seconds = (performance.now() - started) / 1000;

        expect(
          groups.flat().toSorted((left, right) => left - right),
        ).toStrictEqual(vectors.map((_, index) => index));
        expect(seconds).toBeLessThan(MAXIMUM_SCALE_SECONDS);
        expect(clusterVectors(vectors, 0.7)).toStrictEqual(groups);
      },
      SCALE_TEST_TIMEOUT_MS,
    );

    it("merges the leader clusters of a noisy blob into the same groups every time", () => {
      const vectors = seededVectors({
        count: 150,
        dimensions: 64,
        noise: 0.2,
        seed: 11,
        shared: 1,
      });
      const groups = clusterVectors(vectors, 0.7);

      expect(groups.length).toBeLessThan(vectors.length / 2);
      expect(clusterVectors(vectors, 0.7)).toStrictEqual(groups);
    });
  });

  describe(induceClusters, () => {
    const options = { minimumWords: 2, threshold: 0.7 };

    it("orders clusters by words then smallest id, and gives a thin cluster's word to the nearest", () => {
      const senses = [
        sense("a", "w1", 0, [1, 0, 0]),
        sense("b", "w2", 0, [1, 0.1, 0]),
        sense("c", "w3", 0, [0, 1, 0]),
        sense("d", "w4", 0, [0, 1, 0.1]),
        sense("e", "w5", 0, [0, 1, 0]),
        sense("f", "w6", 0, [0, 0, 1]),
      ];
      const parts = senses.map(({ wordId }, index) => ({
        partId: `p${index}`,
        wordId,
      }));
      const induced = induceClusters(senses, parts, options);

      expect(induced.clusters.map(({ partIds }) => partIds)).toStrictEqual([
        ["p2", "p3", "p4", "p5"],
        ["p0", "p1"],
      ]);
      // Orthogonal to both, the lone word ties to the first cluster.
      expect(induced.outlierSenses).toBe(1);
      expect(induced.unassignedParts).toBe(0);
    });

    it("records the word sense nearest the centroid, and sends an outlier word to the nearest cluster", () => {
      const senses = [
        sense("a", "w1", 0, [1, 0, 0]),
        sense("b", "w2", 0, [1, 0.1, 0]),
        sense("c", "w3", 0, [0, 1, 0]),
        sense("d", "w4", 0, [0.1, 1, 0]),
        // One sense of each direction: a tie goes to the earliest sense.
        sense("e", "w5", 0, [0.5, 1, 0]),
        sense("f", "w5", 1, [1, 0.3, 0]),
        // An outlier word, nearer the second direction than the first.
        sense("g", "w6", 0, [0.3, 0.6, 1]),
      ];
      const parts = ["w1", "w2", "w3", "w4", "w5", "w6", "w7"].map(
        (wordId) => ({ partId: `p-${wordId}`, wordId }),
      );
      const { clusters, unassignedParts } = induceClusters(
        senses,
        parts,
        options,
      );
      const choice = (partId: string): string | undefined =>
        clusters
          .flatMap(({ assignments }) => assignments)
          .find((assignment) => assignment.partId === partId)?.wordSenseId;

      expect(choice("p-w1")).toBe("a");
      expect(choice("p-w5")).toBe("e");
      expect(choice("p-w6")).toBe("g");
      expect(clusters[1]?.partIds).toContain("p-w6");
      // w7 has no embedded sense, so it stays unassigned.
      expect(choice("p-w7")).toBeUndefined();
      expect(unassignedParts).toBe(1);
    });

    it("chooses the word's sense nearest the centroid when the later one is nearer", () => {
      const senses = [
        sense("a", "w1", 0, [1, 0]),
        sense("b", "w2", 0, [1, 0]),
        sense("p0", "w3", 0, [1, 0.6]),
        sense("p1", "w3", 1, [1, 0.05]),
      ];
      const { clusters } = induceClusters(
        senses,
        ["w1", "w2", "w3"].map((wordId) => ({ partId: `p-${wordId}`, wordId })),
        options,
      );

      expect(clusters).toHaveLength(1);
      expect(clusters[0]?.assignments.at(-1)).toStrictEqual({
        partId: "p-w3",
        wordSenseId: "p1",
      });
    });

    it("chooses the earlier position when two senses are equally near the centroid", () => {
      // Mirror images about the first axis: exactly the same cosine to the
      // centroid. The later position is listed first and sorts first by id, so neither order nor id can decide.
      const senses = [
        sense("a", "w1", 0, [1, 0]),
        sense("b", "w2", 0, [1, 0]),
        sense("a1", "w3", 1, [1, -0.5]),
        sense("z0", "w3", 0, [1, 0.5]),
      ];
      const { clusters } = induceClusters(
        senses,
        ["w1", "w2", "w3"].map((wordId) => ({ partId: `p-${wordId}`, wordId })),
        options,
      );

      expect(clusters[0]?.assignments.at(-1)).toStrictEqual({
        partId: "p-w3",
        wordSenseId: "z0",
      });
    });

    it("assigns nothing when no cluster is kept", () => {
      const senses = [sense("a", "w1", 0, [1, 0])];
      const { clusters, unassignedParts } = induceClusters(
        senses,
        [{ partId: "p1", wordId: "w1" }],
        options,
      );

      expect(clusters).toStrictEqual([]);
      expect(unassignedParts).toBe(1);
    });

    it("orders clusters of as many words by their smallest sense id", () => {
      const senses = [
        sense("d", "w1", 0, [0, 1]),
        sense("c", "w2", 0, [0, 1]),
        sense("b", "w3", 0, [1, 0]),
        sense("a", "w4", 0, [1, 0]),
      ];
      const parts = senses.map(({ wordId }) => ({
        partId: `p-${wordId}`,
        wordId,
      }));
      const { clusters } = induceClusters(senses, parts, options);

      expect(clusters.map(({ partIds }) => partIds)).toStrictEqual([
        ["p-w3", "p-w4"],
        ["p-w1", "p-w2"],
      ]);
    });

    it("assigns an occurrence to the cluster with most of its word's senses, ties to the earliest sense", () => {
      const senses = [
        sense("a", "x", 0, [1, 0]),
        sense("b", "y", 0, [1, 0]),
        sense("c", "y", 1, [0, 1]),
        sense("d", "z", 0, [0, 1]),
        sense("e", "z", 1, [1, 0]),
        sense("f", "z", 2, [1, 0]),
        sense("g", "t", 0, [0, 1]),
      ];
      const parts = ["x", "y", "z", "t"].map((wordId) => ({
        partId: `p-${wordId}`,
        wordId,
      }));
      const { clusters } = induceClusters(senses, parts, {
        minimumWords: 1,
        threshold: 0.7,
      });
      const clusterOf = (partId: string): number =>
        clusters.findIndex((cluster) => cluster.partIds.includes(partId));

      expect(clusterOf("p-x")).toBe(clusterOf("p-y"));
      expect(clusterOf("p-z")).toBe(clusterOf("p-x"));
      expect(clusterOf("p-t")).not.toBe(clusterOf("p-x"));
    });

    it("drops a cluster no occurrence chose and reports it, however many words hold its senses", () => {
      // Each word has two senses one way and a minority sense the other way,
      // so the minority cluster holds two words but is no occurrence's best.
      const senses = [
        sense("a1", "w1", 0, [1, 0]),
        sense("a2", "w1", 1, [1, 0]),
        sense("b1", "w1", 2, [0, 1]),
        sense("a3", "w2", 0, [1, 0]),
        sense("a4", "w2", 1, [1, 0]),
        sense("b2", "w2", 2, [0, 1]),
      ];
      const parts = ["w1", "w2"].map((wordId) => ({
        partId: `p-${wordId}`,
        wordId,
      }));
      const induced = induceClusters(senses, parts, options);

      expect(induced.clusters.map(({ partIds }) => partIds)).toStrictEqual([
        ["p-w1", "p-w2"],
      ]);
      expect(induced.droppedForAssignment).toBe(1);
      expect(induced.droppedForWords).toBe(0);
      expect(induced.outlierSenses).toBe(2);
    });

    it("drops a cluster with too few assigned words and gives its occurrences to the next best", () => {
      const senses = [
        sense("a1", "w1", 0, [1, 0]),
        sense("a2", "w2", 0, [1, 0]),
        sense("c1", "w3", 0, [0, 1]),
        sense("a3", "w3", 1, [1, 0]),
        sense("a4", "w4", 0, [1, 0]),
        sense("c2", "w4", 1, [0, 1]),
      ];
      const parts = ["w1", "w2", "w3", "w4"].map((wordId) => ({
        partId: `p-${wordId}`,
        wordId,
      }));
      const induced = induceClusters(senses, parts, options);

      expect(induced.droppedForAssignment).toBe(1);
      expect(induced.clusters.map(({ partIds }) => partIds)).toStrictEqual([
        ["p-w1", "p-w2", "p-w3", "p-w4"],
      ]);
    });

    it("never keeps a cluster with fewer assigned words than the minimum", () => {
      const senses = Array.from({ length: 24 }, (_, index) =>
        sense(
          `s${String(index).padStart(2, "0")}`,
          `w${index % 8}`,
          Math.floor(index / 8),
          [Math.cos(index * 1.3), Math.sin(index * 1.3)],
        ),
      );
      const parts = Array.from({ length: 8 }, (_, index) => ({
        partId: `p${index}`,
        wordId: `w${index}`,
      }));

      for (const minimumWords of [1, 2, 3, 4]) {
        const { clusters } = induceClusters(senses, parts, {
          minimumWords,
          threshold: 0.9,
        });

        for (const { partIds } of clusters) {
          expect(partIds.length).toBeGreaterThanOrEqual(minimumWords);
        }
      }
    });

    it("leaves an occurrence unassigned when its word has no embedded sense", () => {
      const induced = induceClusters(
        [sense("a", "w1", 0, [1, 0])],
        [
          { partId: "p1", wordId: "w1" },
          { partId: "p2", wordId: "missing" },
        ],
        { minimumWords: 1, threshold: 0.7 },
      );

      expect(induced.unassignedParts).toBe(1);
      expect(induced.clusters.map(({ partIds }) => partIds)).toStrictEqual([
        ["p1"],
      ]);
    });
  });
});
