import { Injectable } from "@nestjs/common";

import {
  MAX_SETTLE_PASSES,
  MERGE_SIMILARITY,
  SELECTED_SHARE,
} from "../../cluster-affix-senses.constants";

import { CentroidsService } from "./modules/centroids/centroids.service";

import type {
  AffixOccurrence,
  Centroid,
  Choice,
  ClusterOptions,
  EmbeddedSense,
  InducedCluster,
  InducedClusters,
  LabelledVector,
  MorphemeOccurrence,
  PlannedCluster,
  StoredSense,
} from "../../cluster-affix-senses.types";

/**
 * Induces cosine sense clusters for an affix and plans how induced clusters map
 * onto stored morpheme senses by member signature.
 */
@Injectable()
export class PlanClustersService {
  // 🏗 Dependency Injection

  constructor(private readonly centroidsService: CentroidsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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

  /** The clusters of similar senses, merged, with the most words first. */
  private candidateClusters(
    senses: readonly EmbeddedSense[],
    threshold: number,
  ): (readonly EmbeddedSense[])[] {
    return this.mergeSimilarSenses(
      this.clusterVectors(
        senses.map(({ vector }) => vector),
        threshold,
      ).map((indexes) =>
        indexes.flatMap((index) => senses.slice(index, index + 1)),
      ),
    ).toSorted((left, right) => this.compareClusters(left, right));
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

    return occurrences.map(({ wordId, wordMorphemeId }) => ({
      index: this.bestCluster(
        senses.filter((sense) => sense.wordId === wordId),
        clusterOf,
      ),
      wordId,
      wordMorphemeId,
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

  /** The kept cluster at `index`: its senses, and the occurrences the choices assigned to it. */
  private inducedCluster(
    members: readonly EmbeddedSense[],
    chosen: readonly Choice[],
    index: number,
  ): InducedCluster {
    const assignments = chosen
      .flatMap(({ index: at, senseId, wordMorphemeId }) =>
        at === index && senseId !== undefined
          ? [{ wordMorphemeId, wordSenseId: senseId }]
          : [],
      )
      .toSorted(
        (left, right) =>
          Number(left.wordMorphemeId > right.wordMorphemeId) -
          Number(left.wordMorphemeId < right.wordMorphemeId),
      );

    return {
      assignments,
      senses: members,
      wordMorphemeIds: assignments.map(({ wordMorphemeId }) => wordMorphemeId),
    };
  }

  /** One pass in order: join the nearest cluster at `threshold` or lead a new one. */
  private leaderItems(
    units: readonly (readonly number[])[],
    threshold: number,
  ): LabelledVector[] {
    const centroids: Centroid[] = [];

    return units.map((unit) => {
      const nearest = this.centroidsService.nearestCentroid(
        unit,
        centroids,
        centroids.length,
      );
      const label =
        nearest.similarity >= threshold ? nearest.label : centroids.length;
      const joined = centroids[label];

      centroids[label] = this.centroidsService.centroidOf(
        label,
        joined === undefined
          ? [...unit]
          : this.centroidsService.add(joined.sum, unit),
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
    const merged = this.centroidsService.mergeClusters(items, threshold);

    return merged.every(({ label }, index) => label === items[index]?.label)
      ? items
      : this.mergeAndSettle(this.settle(merged, passes), threshold, passes);
  }

  // A word with no sense in a kept cluster joins the cluster nearest to any of its
  // senses by cosine to the centroid; one with no embedded sense stays unassigned.
  /** Gives each occurrence its word sense: the one nearest its cluster, or the nearest cluster. */
  private nearestClusters(
    senses: readonly EmbeddedSense[],
    live: readonly (readonly EmbeddedSense[])[],
    chosen: readonly Choice[],
  ): Choice[] {
    const centroids = live.map((members, index) =>
      this.centroidsService.centroidOf(
        index,
        members.reduce<number[]>(
          (sum, { vector }) =>
            this.centroidsService.add(sum, this.unitVector(vector)),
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
                : this.centroidsService.dot(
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

  /** Each vector moved to its nearest centroid, the lowest label on a tie. */
  private reassign(items: readonly LabelledVector[]): LabelledVector[] {
    const centroids = this.centroidsService.centroidsOf(items);

    return items.map(({ label, unit }) => ({
      label: this.centroidsService.nearestCentroid(unit, centroids, label)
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

  // A vector shorter than another counts as zero in the dimensions it lacks.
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
    const kept = live.map((members, index) =>
      this.inducedCluster(members, chosen, index),
    );

    return {
      clusters: kept,
      droppedForAssignment: wordy.length - live.length,
      droppedForWords: candidates.length - wordy.length,
      outlierSenses:
        senses.length -
        this.totalOf(kept.map(({ senses: held }) => held.length)),
      unassignedWords:
        occurrences.length -
        this.totalOf(kept.map(({ wordMorphemeIds }) => wordMorphemeIds.length)),
    };
  }

  /** Merges senses whose centroids reach `threshold` in cosine, the closest pair first, until none do; a merged sense's centroid comes from all its members. */
  mergeSimilarSenses(
    senses: readonly (readonly EmbeddedSense[])[],
    threshold = MERGE_SIMILARITY,
  ): (readonly EmbeddedSense[])[] {
    const centroids = senses.map((members, index) =>
      this.centroidsService.centroidOf(
        index,
        members.reduce<number[]>(
          (sum, { vector }) =>
            this.centroidsService.add(sum, this.unitVector(vector)),
          [],
        ),
      ),
    );
    const closest = centroids
      .flatMap((left, at) =>
        centroids.slice(at + 1).map((right) => ({
          at,
          other: right.label,
          similarity: this.centroidsService.centroidSimilarity(left, right),
        })),
      )
      .filter(({ similarity }) => similarity >= threshold)
      .toSorted(
        (left, right) =>
          right.similarity - left.similarity ||
          left.at - right.at ||
          left.other - right.other,
      )[0];

    if (closest === undefined) {
      return [...senses];
    }

    return this.mergeSimilarSenses(
      senses.flatMap((members, index) => {
        if (index === closest.other) {
          return [];
        }

        return index === closest.at
          ? [[...members, ...(senses[closest.other] ?? [])]]
          : [members];
      }),
      threshold,
    );
  }

  /** The base parts of speech the members of a cluster select. */
  partsOfSpeechOf(
    cluster: InducedCluster,
    occurrences: readonly MorphemeOccurrence[],
  ): string[] {
    const wanted = new Set(cluster.wordMorphemeIds);

    return this.selectedPartsOfSpeech(
      occurrences.flatMap(({ basePartOfSpeech, wordMorphemeId }) =>
        wanted.has(wordMorphemeId) && basePartOfSpeech !== null
          ? [basePartOfSpeech]
          : [],
      ),
    );
  }

  /** The clusters against a morpheme's stored senses: a stored sense of the same members is kept, at the cluster's new position. */
  planClusters(
    clusters: readonly InducedCluster[],
    stored: readonly StoredSense[],
    occurrences: readonly MorphemeOccurrence[],
  ): PlannedCluster[] {
    const bySignature = new Map(
      stored
        .filter(({ wordMorphemeIds }) => wordMorphemeIds.length > 0)
        .map((sense) => [sense.wordMorphemeIds.join(","), sense]),
    );

    return clusters.map((cluster, position) => {
      const signature = cluster.wordMorphemeIds.join(",");

      return {
        cluster,
        kept: bySignature.get(signature),
        partsOfSpeech: this.partsOfSpeechOf(cluster, occurrences),
        position,
        signature,
      };
    });
  }

  /** The parts of speech making up at least `share` of the list, the commonest first, ties by name. */
  selectedPartsOfSpeech(
    partsOfSpeech: readonly string[],
    share = SELECTED_SHARE,
  ): string[] {
    const counts = new Map<string, number>();

    for (const part of partsOfSpeech) {
      counts.set(part, (counts.get(part) ?? 0) + 1);
    }

    return [...counts.entries()]
      .filter(([, count]) => count / partsOfSpeech.length >= share)
      .toSorted(
        ([leftPart, left], [rightPart, right]) =>
          right - left || leftPart.localeCompare(rightPart, "en"),
      )
      .map(([part]) => part);
  }

  /** A vector scaled to length one; a zero vector stays zero. */
  unitVector(vector: readonly number[]): number[] {
    const length = Math.sqrt(this.centroidsService.dot(vector, vector));

    return length === 0 ? [...vector] : vector.map((value) => value / length);
  }
}
