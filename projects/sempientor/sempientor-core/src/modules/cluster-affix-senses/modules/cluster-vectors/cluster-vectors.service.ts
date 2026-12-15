import { Injectable } from "@nestjs/common";

import { MAX_SETTLE_PASSES } from "../../cluster-affix-senses.constants";

import { ClusterCentroidsService } from "./modules/cluster-centroids/cluster-centroids.service";

import type {
  AffixOccurrence,
  Centroid,
  Choice,
  ClusterOptions,
  EmbeddedSense,
  InducedCluster,
  InducedClusters,
  LabelledVector,
} from "../../cluster-affix-senses.types";

/**
 * Groups embedded vectors into clusters by cosine: a leader pass, then
 * settling and merging until no two clusters are close enough to merge. It
 * reads no database and calls no model.
 */
@Injectable()
export class ClusterVectorsService {
  // 🏗 Dependency Injection

  constructor(private readonly clusterCentroids: ClusterCentroidsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Each live cluster with the occurrences chosen for it, in occurrence order. */
  private assembleClusters(
    live: readonly (readonly EmbeddedSense[])[],
    chosen: readonly Choice[],
  ): InducedCluster[] {
    return live.map((members, index) => {
      const assignments = chosen
        .flatMap(({ index: at, senseId, wordAffixId }) =>
          at === index && senseId !== undefined
            ? [{ wordAffixId, wordSenseId: senseId }]
            : [],
        )
        .toSorted(
          (left, right) =>
            Number(left.wordAffixId > right.wordAffixId) -
            Number(left.wordAffixId < right.wordAffixId),
        );

      return {
        assignments,
        senses: members,
        wordAffixIds: assignments.map(({ wordAffixId }) => wordAffixId),
      };
    });
  }

  /** Assigns occurrences, dropping the thinnest cluster until all have enough words. */
  private assignStable(
    context: {
      minimumWords: number;
      occurrences: readonly AffixOccurrence[];
      senses: readonly EmbeddedSense[];
    },
    clusters: readonly (readonly EmbeddedSense[])[],
  ): {
    chosen: Choice[];
    live: readonly (readonly EmbeddedSense[])[];
  } {
    const { minimumWords, occurrences, senses } = context;
    const chosen = this.chooseClusters(senses, occurrences, clusters);
    const words = clusters.map(
      (_, index) =>
        new Set(
          chosen
            .filter((choice) => choice.index === index)
            .map(({ wordId }) => wordId),
        ).size,
    );
    const thinnest = Math.min(...words);

    return thinnest >= minimumWords
      ? { chosen, live: clusters }
      : this.assignStable(
          context,
          clusters.filter((_, index) => index !== words.lastIndexOf(thinnest)),
        );
  }

  /** The cluster with most of a word's senses, ties to the earliest sense. */
  private bestCluster(
    senses: readonly EmbeddedSense[],
    clusterOf: ReadonlyMap<string, number>,
  ): number | undefined {
    const counts = new Map<number, { count: number; first: number }>();

    for (const { position, senseId } of senses) {
      const index = clusterOf.get(senseId);

      if (index !== undefined) {
        const entry = counts.get(index) ?? { count: 0, first: position };

        counts.set(index, {
          count: entry.count + 1,
          first: Math.min(entry.first, position),
        });
      }
    }

    return [...counts.entries()].toSorted(
      ([, left], [, right]) =>
        right.count - left.count || left.first - right.first,
    )[0]?.[0];
  }

  /** The groups of senses whose vectors cluster at `threshold`, the widest first. */
  private candidateClusters(
    senses: readonly EmbeddedSense[],
    threshold: number,
  ): EmbeddedSense[][] {
    return this.clusterVectors(
      senses.map(({ vector }) => vector),
      threshold,
    )
      .map((indexes) =>
        indexes.flatMap((index) => senses.slice(index, index + 1)),
      )
      .toSorted((a, b) => this.compareClusters(a, b));
  }

  /** The cluster each occurrence is assigned to, if any. */
  private chooseClusters(
    senses: readonly EmbeddedSense[],
    occurrences: readonly AffixOccurrence[],
    clusters: readonly (readonly EmbeddedSense[])[],
  ): Choice[] {
    const clusterOf = new Map(
      clusters.flatMap((members, index) =>
        members.map(({ senseId }) => [senseId, index] as const),
      ),
    );

    return occurrences.map(({ wordAffixId, wordId }) => ({
      index: this.bestCluster(
        senses.filter((sense) => sense.wordId === wordId),
        clusterOf,
      ),
      wordAffixId,
      wordId,
    }));
  }

  /** The cluster with the most words first, then the smallest sense id. */
  private compareClusters(
    left: readonly EmbeddedSense[],
    right: readonly EmbeddedSense[],
  ): number {
    return (
      this.wordCount(right) - this.wordCount(left) ||
      this.smallestId(left).localeCompare(this.smallestId(right), "en")
    );
  }

  /** Indexes grouped by label, ordered by each group's first index. */
  private groupsOf(items: readonly LabelledVector[]): number[][] {
    const groups = new Map<number, number[]>();

    for (const [index, { label }] of items.entries()) {
      const group = groups.get(label);

      if (group === undefined) {
        groups.set(label, [index]);
      } else {
        group.push(index);
      }
    }

    return [...groups.values()];
  }

  /** One pass in order: join the nearest cluster at `threshold` or lead a new one. */
  private leaderItems(
    units: readonly (readonly number[])[],
    threshold: number,
  ): LabelledVector[] {
    const centroids: Centroid[] = [];

    return units.map((unit) => {
      const nearest = this.clusterCentroids.nearestCentroid(
        unit,
        centroids,
        centroids.length,
      );
      const label =
        nearest.similarity >= threshold ? nearest.label : centroids.length;
      const joined = centroids[label];

      centroids[label] = this.clusterCentroids.centroidOf(
        label,
        joined === undefined
          ? [...unit]
          : this.clusterCentroids.add(joined.sum, unit),
      );

      return { label, unit };
    });
  }

  /** Merges what reaches `threshold` and settles, again and again, until a merge changes nothing. */
  private mergeAndSettle(
    items: readonly LabelledVector[],
    threshold: number,
    passes: number,
  ): readonly LabelledVector[] {
    const merged = this.clusterCentroids.mergeClusters(items, threshold);

    return merged.every(({ label }, index) => label === items[index]?.label)
      ? items
      : this.mergeAndSettle(this.settle(merged, passes), threshold, passes);
  }

  /** Gives each occurrence its word sense: the one nearest its cluster, or the nearest cluster. */
  private nearestClusters(
    senses: readonly EmbeddedSense[],
    live: readonly (readonly EmbeddedSense[])[],
    chosen: readonly Choice[],
  ): Choice[] {
    const centroids = live.map((members, index) =>
      this.clusterCentroids.centroidOf(
        index,
        members.reduce<number[]>(
          (sum, { vector }) =>
            this.clusterCentroids.add(sum, this.unitVector(vector)),
          [],
        ),
      ),
    );

    return chosen.map((choice) => {
      const inCluster = new Set(
        (live[choice.index ?? -1] ?? []).map(({ senseId }) => senseId),
      );
      const own = senses.filter(
        ({ senseId, wordId }) =>
          wordId === choice.wordId &&
          (choice.index === undefined || inCluster.has(senseId)),
      );
      const candidates = own.flatMap((sense) =>
        centroids
          .filter(
            ({ label }) => choice.index === undefined || label === choice.index,
          )
          .map((centroid) => ({
            centroid,
            sense,
            similarity:
              centroid.length === 0
                ? 0
                : this.clusterCentroids.dot(
                    this.unitVector(sense.vector),
                    centroid.sum,
                  ) / centroid.length,
          })),
      );
      const [best] = candidates.toSorted(
        (left, right) =>
          right.similarity - left.similarity ||
          left.sense.position - right.sense.position ||
          left.centroid.label - right.centroid.label,
      );

      return best === undefined
        ? choice
        : {
            ...choice,
            index: best.centroid.label,
            senseId: best.sense.senseId,
          };
    });
  }

  /** How many senses and occurrences the clusters hold in all. */
  private placedCounts(clusters: readonly InducedCluster[]): {
    senses: number;
    words: number;
  } {
    return {
      senses: this.totalOf(clusters.map(({ senses: held }) => held.length)),
      words: this.totalOf(
        clusters.map(({ wordAffixIds }) => wordAffixIds.length),
      ),
    };
  }

  /** Each vector moved to its nearest centroid, the lowest label on a tie. */
  private reassign(items: readonly LabelledVector[]): LabelledVector[] {
    const centroids = this.clusterCentroids.centroidsOf(items);

    return items.map(({ label, unit }) => ({
      label: this.clusterCentroids.nearestCentroid(unit, centroids, label)
        .label,
      unit,
    }));
  }

  /** Reassigns each vector to its nearest centroid until none moves or the passes run out. */
  private settle(
    items: readonly LabelledVector[],
    passes: number,
  ): LabelledVector[] {
    const next = this.reassign(items);
    const moved = next.some(
      ({ label }, index) => label !== items[index]?.label,
    );

    return passes <= 0 || !moved ? next : this.settle(next, passes - 1);
  }

  /** The smallest sense id of a cluster. */
  private smallestId(senses: readonly EmbeddedSense[]): string {
    return senses
      .map(({ senseId }) => senseId)
      .reduce((smallest, id) =>
        id.localeCompare(smallest, "en") < 0 ? id : smallest,
      );
  }

  /** The total of some counts. */
  private totalOf(counts: readonly number[]): number {
    return counts.reduce((total, count) => total + count, 0);
  }

  /** How many different words the senses belong to. */
  private wordCount(senses: readonly EmbeddedSense[]): number {
    return new Set(senses.map(({ wordId }) => wordId)).size;
  }

  // 🌎 Public Methods

  /** Groups vectors by cosine: leader pass, settle, then merge and settle until no clusters reach `threshold`. */
  clusterVectors(
    vectors: readonly (readonly number[])[],
    threshold: number,
    maximumPasses = MAX_SETTLE_PASSES,
  ): number[][] {
    const settled = this.settle(
      this.leaderItems(
        vectors.map((vector) => this.unitVector(vector)),
        threshold,
      ),
      maximumPasses,
    );

    return this.groupsOf(
      this.mergeAndSettle(settled, threshold, maximumPasses),
    );
  }

  /** Clusters senses and assigns each occurrence to one cluster of enough assigned words. */
  induceClusters(
    senses: readonly EmbeddedSense[],
    occurrences: readonly AffixOccurrence[],
    { minimumWords, threshold }: ClusterOptions,
  ): InducedClusters {
    const candidates = this.candidateClusters(senses, threshold);
    const wordy = candidates.filter(
      (members) => this.wordCount(members) >= minimumWords,
    );
    const stable = this.assignStable(
      { minimumWords, occurrences, senses },
      wordy,
    );
    const { live } = stable;
    const chosen = this.nearestClusters(senses, live, stable.chosen);
    const kept = this.assembleClusters(live, chosen);

    const placed = this.placedCounts(kept);

    return {
      clusters: kept,
      droppedForAssignment: wordy.length - live.length,
      droppedForWords: candidates.length - wordy.length,
      outlierSenses: senses.length - placed.senses,
      unassignedWords: occurrences.length - placed.words,
    };
  }

  /** A vector scaled to length one; a zero vector stays zero. */
  unitVector(vector: readonly number[]): number[] {
    const length = Math.sqrt(this.clusterCentroids.dot(vector, vector));

    return length === 0 ? [...vector] : vector.map((value) => value / length);
  }
}
