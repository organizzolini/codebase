import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CentroidsService } from "./modules/centroids/centroids.service";
import { PlanClustersService } from "./plan-clusters.service";

import type { EmbeddedSense } from "../../cluster-affix-senses.types";

const service = new PlanClustersService(new CentroidsService());

/** Vectors scattered around seeded centers: `spread` of 1 puts each at about 45 degrees. */
function seededBlobs(options: {
  blobs: number;
  dimensions: number;
  perBlob: number;
  seed: number;
  spread: number;
}): number[][] {
  const { blobs, dimensions, perBlob, seed, spread } = options;
  const next = seededRandom(seed + 1);
  const centers = seededVectors({ count: blobs, dimensions, seed });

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

/** Vectors of seeded noise, each shifted along the first axis by `shared`, scaled by `spread`. */
function seededVectors(options: {
  count: number;
  dimensions: number;
  seed: number;
  shared?: number;
  spread?: number;
}): number[][] {
  const { count, dimensions, seed, shared = 0, spread = 1 } = options;
  const next = seededRandom(seed);

  return Array.from({ length: count }, () =>
    Array.from(
      { length: dimensions },
      (_, index) => (index === 0 ? shared : 0) + next() * spread,
    ),
  );
}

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

describe(PlanClustersService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PlanClustersService, {
      providers: [CentroidsService],
    });

    expect(instance).toBeInstanceOf(PlanClustersService);
  });

  describe("planClusters", () => {
    it("reconciles matching stored clusters by member signature and computes selected parts of speech", () => {
      const induced = service.induceClusters(
        [
          { position: 0, senseId: "s1", vector: [1, 0], wordId: "w1" },
          { position: 0, senseId: "s2", vector: [1, 0], wordId: "w2" },
        ],
        [
          { wordId: "w1", wordMorphemeId: "wm1" },
          { wordId: "w2", wordMorphemeId: "wm2" },
        ],
        { minimumWords: 2, threshold: 0.7 },
      );

      expect(
        service.planClusters(
          induced.clusters,
          [
            {
              defined: true,
              id: "ms1",
              position: 0,
              wordMorphemeIds: ["wm1", "wm2"],
            },
          ],
          [
            {
              basePartOfSpeech: "adj",
              stem: "fair",
              stemWordId: null,
              wordId: "w1",
              wordMorphemeId: "wm1",
            },
            {
              basePartOfSpeech: "adj",
              stem: "kind",
              stemWordId: null,
              wordId: "w2",
              wordMorphemeId: "wm2",
            },
          ],
        ),
      ).toMatchObject([
        {
          kept: { id: "ms1" },
          partsOfSpeech: ["adj"],
          position: 0,
          signature: "wm1,wm2",
        },
      ]);
    });
  });

  describe("unitVector", () => {
    it("scales a vector to length one and leaves zero alone", () => {
      expect(service.unitVector([3, 4])).toStrictEqual([0.6, 0.8]);
      expect(service.unitVector([0, 0])).toStrictEqual([0, 0]);
    });
  });

  describe("mergeSimilarSenses", () => {
    const first = [sense("a", "w1", 0, [1, 0]), sense("b", "w2", 0, [1, 0])];

    it("merges senses whose centroids reach the threshold, combining their members", () => {
      const near = [sense("c", "w3", 0, [0.95, Math.sqrt(1 - 0.95 ** 2)])];

      expect(service.mergeSimilarSenses([first, near], 0.9)).toStrictEqual([
        [...first, ...near],
      ]);
    });

    it("merges tied pairs lowest first, so equal centroids all end up as one group", () => {
      const same = [sense("c", "w3", 0, [1, 0])];
      const other = [sense("d", "w4", 0, [1, 0])];

      expect(
        service.mergeSimilarSenses([first, same, other], 0.5),
      ).toStrictEqual([[...first, ...same, ...other]]);
    });

    it("keeps apart senses below the threshold, and merges again from the merged centroid", () => {
      const far = [sense("c", "w3", 0, [0.5, Math.sqrt(1 - 0.25)])];
      const near = [sense("d", "w4", 0, [0.95, Math.sqrt(1 - 0.95 ** 2)])];

      expect(service.mergeSimilarSenses([first, far], 0.9)).toStrictEqual([
        first,
        far,
      ]);
      expect(service.mergeSimilarSenses([first, far, near], 0.9)).toStrictEqual(
        [[...first, ...near], far],
      );
    });
  });

  describe("selectedPartsOfSpeech", () => {
    it("keeps the parts of speech with at least a quarter of the members, the commonest first", () => {
      const parts = [
        ...Array.from({ length: 6 }, () => "noun"),
        ...Array.from({ length: 3 }, () => "adj"),
        "verb",
      ];

      expect(service.selectedPartsOfSpeech(parts)).toStrictEqual([
        "noun",
        "adj",
      ]);
      expect(service.selectedPartsOfSpeech([])).toStrictEqual([]);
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
      expect(service.clusterVectors([[1], [1, 0], [0, 1]], 0.7)).toStrictEqual([
        [0, 1],
        [2],
      ]);
      expect(service.clusterVectors([[1, 0], [1]], 0.7)).toStrictEqual([
        [0, 1],
      ]);
      expect(service.clusterVectors([[0, 1], [1], [1, 0]], 0.7)).toStrictEqual([
        [0],
        [1, 2],
      ]);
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
            closestGroups(vectors, service.clusterVectors(vectors, threshold)),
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
        wordId,
        wordMorphemeId: `p${index}`,
      }));
      const induced = service.induceClusters(senses, occurrences, options);

      expect(
        induced.clusters.map(({ wordMorphemeIds }) => wordMorphemeIds),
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
        (wordId) => ({ wordId, wordMorphemeId: `p-${wordId}` }),
      );
      const { clusters, unassignedWords } = service.induceClusters(
        senses,
        occurrences,
        options,
      );
      const choice = (wordMorphemeId: string): string | undefined =>
        clusters
          .flatMap(({ assignments }) => assignments)
          .find((assignment) => assignment.wordMorphemeId === wordMorphemeId)
          ?.wordSenseId;

      expect(choice("p-w1")).toBe("a");
      expect(choice("p-w5")).toBe("e");
      expect(choice("p-w6")).toBe("g");
      expect(clusters[1]?.wordMorphemeIds).toContain("p-w6");
      // w7 has no embedded sense, so it stays unassigned.
      expect(choice("p-w7")).toBeUndefined();
      expect(unassignedWords).toBe(1);
    });

    it("gives a word whose only sense is a zero vector that cluster's sense, with no similarity", () => {
      const senses = [
        sense("z", "w1", 0, [0, 0, 0]),
        sense("a", "w2", 0, [1, 0, 0]),
      ];
      const occurrences = ["w1", "w2"].map((wordId) => ({
        wordId,
        wordMorphemeId: `p-${wordId}`,
      }));
      const { clusters } = service.induceClusters(senses, occurrences, {
        minimumWords: 1,
        threshold: 0.7,
      });

      expect(
        clusters
          .flatMap(({ assignments }) => assignments)
          .find(({ wordMorphemeId }) => wordMorphemeId === "p-w1")?.wordSenseId,
      ).toBe("z");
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
          wordId,
          wordMorphemeId: `p-${wordId}`,
        })),
        options,
      );

      expect(clusters).toHaveLength(1);
      expect(clusters[0]?.assignments.at(-1)).toStrictEqual({
        wordMorphemeId: "p-w3",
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
          wordId,
          wordMorphemeId: `p-${wordId}`,
        })),
        options,
      );

      expect(clusters[0]?.assignments.at(-1)).toStrictEqual({
        wordMorphemeId: "p-w3",
        wordSenseId: "z0",
      });
    });

    it("assigns nothing when no cluster is kept", () => {
      const senses = [sense("a", "w1", 0, [1, 0])];
      const { clusters, unassignedWords } = service.induceClusters(
        senses,
        [{ wordId: "w1", wordMorphemeId: "p1" }],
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
        wordId,
        wordMorphemeId: `p-${wordId}`,
      }));
      const { clusters } = service.induceClusters(senses, occurrences, options);

      expect(
        clusters.map(({ wordMorphemeIds }) => wordMorphemeIds),
      ).toStrictEqual([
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
        wordId,
        wordMorphemeId: `p-${wordId}`,
      }));
      const { clusters } = service.induceClusters(senses, occurrences, {
        minimumWords: 1,
        threshold: 0.7,
      });
      const clusterOf = (wordMorphemeId: string): number =>
        clusters.findIndex((cluster) =>
          cluster.wordMorphemeIds.includes(wordMorphemeId),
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
        wordId,
        wordMorphemeId: `p-${wordId}`,
      }));
      const induced = service.induceClusters(senses, occurrences, options);

      expect(
        induced.clusters.map(({ wordMorphemeIds }) => wordMorphemeIds),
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
        wordId,
        wordMorphemeId: `p-${wordId}`,
      }));
      const induced = service.induceClusters(senses, occurrences, options);

      expect(induced.droppedForAssignment).toBe(1);
      expect(
        induced.clusters.map(({ wordMorphemeIds }) => wordMorphemeIds),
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
        wordId: `w${index}`,
        wordMorphemeId: `p${index}`,
      }));

      for (const minimumWords of [1, 2, 3, 4]) {
        const { clusters } = service.induceClusters(senses, occurrences, {
          minimumWords,
          threshold: 0.9,
        });

        for (const { wordMorphemeIds } of clusters) {
          expect(wordMorphemeIds.length).toBeGreaterThanOrEqual(minimumWords);
        }
      }
    });

    it("leaves an occurrence unassigned when its word has no embedded sense", () => {
      const induced = service.induceClusters(
        [sense("a", "w1", 0, [1, 0])],
        [
          { wordId: "w1", wordMorphemeId: "p1" },
          { wordId: "missing", wordMorphemeId: "p2" },
        ],
        { minimumWords: 1, threshold: 0.7 },
      );

      expect(induced.unassignedWords).toBe(1);
      expect(
        induced.clusters.map(({ wordMorphemeIds }) => wordMorphemeIds),
      ).toStrictEqual([["p1"]]);
    });
  });
});
