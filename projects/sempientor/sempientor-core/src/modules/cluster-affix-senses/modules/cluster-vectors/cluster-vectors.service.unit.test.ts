import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  seededBlobs,
  seededVectors,
} from "../../../../../testing/seeded-vectors";

import { ClusterVectorsService } from "./cluster-vectors.service";
import { ClusterCentroidsService } from "./modules/cluster-centroids/cluster-centroids.service";

import type { EmbeddedSense } from "../../cluster-affix-senses.types";

/** Seconds a scale test may take on a slow CI runner. */
const MAXIMUM_SCALE_SECONDS = 60;

/** Vitest's limit for a scale test, above its bound. */
const SCALE_TEST_TIMEOUT_MS = 180_000;

/** The largest cosine between the summed unit vectors of any two groups. */
function closestGroups(
  vectors: readonly (readonly number[])[],
  groups: readonly (readonly number[])[],
): number {
  const sums = groups.map((group) =>
    group.reduce<number[]>(
      (sum, index) =>
        sum.map(
          (value, at) =>
            value +
            (vectors[index]?.[at] ?? 0) / Math.hypot(...(vectors[index] ?? [])),
        ),
      vectors[0]?.map(() => 0) ?? [],
    ),
  );
  const cosines = sums.flatMap((left, at) =>
    sums
      .slice(at + 1)
      .map(
        (right) =>
          left.reduce(
            (total, value, index) => total + value * (right[index] ?? 0),
            0,
          ) /
          (Math.hypot(...left) * Math.hypot(...right)),
      ),
  );

  return Math.max(-1, ...cosines);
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

describe(ClusterVectorsService, () => {
  let service: ClusterVectorsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ClusterVectorsService, {
      providers: [ClusterCentroidsService],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ClusterVectorsService, {
      providers: [ClusterCentroidsService],
    });

    expect(instance).toBeInstanceOf(ClusterVectorsService);
  });

  describe("cluster affix senses utilities", () => {
    describe("unitVector", () => {
      it("scales a vector to length one and leaves zero alone", () => {
        expect(service.unitVector([3, 4])).toStrictEqual([0.6, 0.8]);
        expect(service.unitVector([0, 0])).toStrictEqual([0, 0]);
      });
    });

    describe("clusterVectors", () => {
      it("separates directions and groups what points the same way", () => {
        const groups = service.clusterVectors(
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
        expect(service.clusterVectors([], 0.5)).toStrictEqual([]);
      });

      it("joins at exactly the threshold and parts just above it", () => {
        const orthogonal = [
          [1, 0],
          [0, 1],
        ];

        expect(service.clusterVectors(orthogonal, 0)).toStrictEqual([[0, 1]]);
        expect(service.clusterVectors(orthogonal, 0.0001)).toStrictEqual([
          [0],
          [1],
        ]);
      });

      it("merges clusters whose centroids end up at the threshold", () => {
        // The second vector is too far from the first to join it, so it leads a
        // cluster the third joins; their centroids then sit at cosine 0.7071.
        const groups = service.clusterVectors(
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
        expect(
          service.clusterVectors([[1], [1, 0], [0, 1]], 0.7),
        ).toStrictEqual([[0, 1], [2]]);
        expect(service.clusterVectors([[1, 0], [1]], 0.7)).toStrictEqual([
          [0, 1],
        ]);
        expect(
          service.clusterVectors([[0, 1], [1], [1, 0]], 0.7),
        ).toStrictEqual([[0], [1, 2]]);
      });

      it("keeps a zero vector apart from every other at a positive threshold", () => {
        expect(
          service.clusterVectors(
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
          service.clusterVectors(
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

        expect(service.clusterVectors(vectors, 0.8)).toStrictEqual(
          service.clusterVectors(vectors, 0.8),
        );
      });

      it(
        "clusters a thousand vectors that never reach the threshold in seconds",
        () => {
          const vectors = seededVectors({
            count: 1000,
            dimensions: 1024,
            seed: 7,
          });
          const started = performance.now();
          const groups = service.clusterVectors(vectors, 0.7);
          const seconds = (performance.now() - started) / 1000;

          expect(groups).toHaveLength(vectors.length);
          expect(seconds).toBeLessThan(MAXIMUM_SCALE_SECONDS);
        },
        SCALE_TEST_TIMEOUT_MS,
      );

      it(
        "clusters a thousand vectors in many merging blobs in seconds, the same way every time",
        () => {
          const vectors = seededBlobs({
            blobs: 20,
            dimensions: 1024,
            perBlob: 62,
            seed: 3,
            spread: 1.1,
          });
          const started = performance.now();
          const groups = service.clusterVectors(vectors, 0.5);
          const seconds = (performance.now() - started) / 1000;

          expect(groups.length).toBeGreaterThanOrEqual(20);
          expect(groups.length).toBeLessThan(vectors.length / 5);
          expect(seconds).toBeLessThan(MAXIMUM_SCALE_SECONDS);
          expect(service.clusterVectors(vectors, 0.5)).toStrictEqual(groups);
        },
        SCALE_TEST_TIMEOUT_MS,
      );

      it("leaves no two clusters whose centroids reach the threshold", () => {
        for (const seed of [1, 2, 3, 4, 5, 6]) {
          const vectors = seededBlobs({
            blobs: 5,
            dimensions: 8,
            perBlob: 8,
            seed,
            spread: 1.5,
          });

          for (const threshold of [0.4, 0.6, 0.8]) {
            expect(
              closestGroups(
                vectors,
                service.clusterVectors(vectors, threshold),
              ),
            ).toBeLessThan(threshold);
          }
        }
      });
    });

    describe("induceClusters", () => {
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
        const occurrences = senses.map(({ wordId }, index) => ({
          wordAffixId: `p${index}`,
          wordId,
        }));
        const induced = service.induceClusters(senses, occurrences, options);

        expect(
          induced.clusters.map(({ wordAffixIds }) => wordAffixIds),
        ).toStrictEqual([
          ["p2", "p3", "p4", "p5"],
          ["p0", "p1"],
        ]);
        // Orthogonal to both, the lone word ties to the first cluster.
        expect(induced.outlierSenses).toBe(1);
        expect(induced.unassignedWords).toBe(0);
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
        const occurrences = ["w1", "w2", "w3", "w4", "w5", "w6", "w7"].map(
          (wordId) => ({ wordAffixId: `p-${wordId}`, wordId }),
        );
        const { clusters, unassignedWords } = service.induceClusters(
          senses,
          occurrences,
          options,
        );
        const choice = (wordAffixId: string): string | undefined =>
          clusters
            .flatMap(({ assignments }) => assignments)
            .find((assignment) => assignment.wordAffixId === wordAffixId)
            ?.wordSenseId;

        expect(choice("p-w1")).toBe("a");
        expect(choice("p-w5")).toBe("e");
        expect(choice("p-w6")).toBe("g");
        expect(clusters[1]?.wordAffixIds).toContain("p-w6");
        // w7 has no embedded sense, so it stays unassigned.
        expect(choice("p-w7")).toBeUndefined();
        expect(unassignedWords).toBe(1);
      });

      it("chooses the word's sense nearest the centroid when the later one is nearer", () => {
        const senses = [
          sense("a", "w1", 0, [1, 0]),
          sense("b", "w2", 0, [1, 0]),
          sense("p0", "w3", 0, [1, 0.6]),
          sense("p1", "w3", 1, [1, 0.05]),
        ];
        const { clusters } = service.induceClusters(
          senses,
          ["w1", "w2", "w3"].map((wordId) => ({
            wordAffixId: `p-${wordId}`,
            wordId,
          })),
          options,
        );

        expect(clusters).toHaveLength(1);
        expect(clusters[0]?.assignments.at(-1)).toStrictEqual({
          wordAffixId: "p-w3",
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
        const { clusters } = service.induceClusters(
          senses,
          ["w1", "w2", "w3"].map((wordId) => ({
            wordAffixId: `p-${wordId}`,
            wordId,
          })),
          options,
        );

        expect(clusters[0]?.assignments.at(-1)).toStrictEqual({
          wordAffixId: "p-w3",
          wordSenseId: "z0",
        });
      });

      it("assigns nothing when no cluster is kept", () => {
        const senses = [sense("a", "w1", 0, [1, 0])];
        const { clusters, unassignedWords } = service.induceClusters(
          senses,
          [{ wordAffixId: "p1", wordId: "w1" }],
          options,
        );

        expect(clusters).toStrictEqual([]);
        expect(unassignedWords).toBe(1);
      });

      it("orders clusters of as many words by their smallest sense id", () => {
        const senses = [
          sense("d", "w1", 0, [0, 1]),
          sense("c", "w2", 0, [0, 1]),
          sense("b", "w3", 0, [1, 0]),
          sense("a", "w4", 0, [1, 0]),
        ];
        const occurrences = senses.map(({ wordId }) => ({
          wordAffixId: `p-${wordId}`,
          wordId,
        }));
        const { clusters } = service.induceClusters(
          senses,
          occurrences,
          options,
        );

        expect(clusters.map(({ wordAffixIds }) => wordAffixIds)).toStrictEqual([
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
        const occurrences = ["x", "y", "z", "t"].map((wordId) => ({
          wordAffixId: `p-${wordId}`,
          wordId,
        }));
        const { clusters } = service.induceClusters(senses, occurrences, {
          minimumWords: 1,
          threshold: 0.7,
        });
        const clusterOf = (wordAffixId: string): number =>
          clusters.findIndex((cluster) =>
            cluster.wordAffixIds.includes(wordAffixId),
          );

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
        const occurrences = ["w1", "w2"].map((wordId) => ({
          wordAffixId: `p-${wordId}`,
          wordId,
        }));
        const induced = service.induceClusters(senses, occurrences, options);

        expect(
          induced.clusters.map(({ wordAffixIds }) => wordAffixIds),
        ).toStrictEqual([["p-w1", "p-w2"]]);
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
        const occurrences = ["w1", "w2", "w3", "w4"].map((wordId) => ({
          wordAffixId: `p-${wordId}`,
          wordId,
        }));
        const induced = service.induceClusters(senses, occurrences, options);

        expect(induced.droppedForAssignment).toBe(1);
        expect(
          induced.clusters.map(({ wordAffixIds }) => wordAffixIds),
        ).toStrictEqual([["p-w1", "p-w2", "p-w3", "p-w4"]]);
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
        const occurrences = Array.from({ length: 8 }, (_, index) => ({
          wordAffixId: `p${index}`,
          wordId: `w${index}`,
        }));

        for (const minimumWords of [1, 2, 3, 4]) {
          const { clusters } = service.induceClusters(senses, occurrences, {
            minimumWords,
            threshold: 0.9,
          });

          for (const { wordAffixIds } of clusters) {
            expect(wordAffixIds.length).toBeGreaterThanOrEqual(minimumWords);
          }
        }
      });

      it("leaves an occurrence unassigned when its word has no embedded sense", () => {
        const induced = service.induceClusters(
          [sense("a", "w1", 0, [1, 0])],
          [
            { wordAffixId: "p1", wordId: "w1" },
            { wordAffixId: "p2", wordId: "missing" },
          ],
          { minimumWords: 1, threshold: 0.7 },
        );

        expect(induced.unassignedWords).toBe(1);
        expect(
          induced.clusters.map(({ wordAffixIds }) => wordAffixIds),
        ).toStrictEqual([["p1"]]);
      });
    });
  });
});
