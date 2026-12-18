import {
  MAX_SETTLE_PASSES,
  MERGE_SIMILARITY,
  SELECTED_SHARE,
} from "../../cluster-affix-senses.constants";

import {
  add,
  centroidOf,
  centroidSimilarity,
  centroidsOf,
  dot,
  mergeClusters,
  nearestCentroid,
} from "./centroid.utilities";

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

// 🌎 Public Functions

// A vector shorter than another counts as zero in the dimensions it lacks.
/** Groups vectors by cosine: leader pass, settle, then merge and settle until no clusters reach `threshold`. */
export function clusterVectors(
  vectors: readonly (readonly number[])[],
  threshold: number,
  maximumPasses = MAX_SETTLE_PASSES,
): number[][] {
  const settled = settle(
    leaderItems(
      vectors.map((vector) => unitVector(vector)),
      threshold,
    ),
    maximumPasses,
  );

  return groupsOf(mergeAndSettle(settled, threshold, maximumPasses));
}

/** Clusters senses and assigns each occurrence to one cluster of enough assigned words. */
export function induceClusters(
  senses: readonly EmbeddedSense[],
  occurrences: readonly AffixOccurrence[],
  { minimumWords, threshold }: ClusterOptions,
): InducedClusters {
  const candidates = candidateClusters(senses, threshold);
  const wordy = candidates.filter(
    (members) => wordCount(members) >= minimumWords,
  );
  const stable = assignStable({ minimumWords, occurrences, senses }, wordy);
  const { live } = stable;
  const chosen = nearestClusters(senses, live, stable.chosen);
  const kept = live.map((members, index) =>
    inducedCluster(members, chosen, index),
  );

  return {
    clusters: kept,
    droppedForAssignment: wordy.length - live.length,
    droppedForWords: candidates.length - wordy.length,
    outlierSenses:
      senses.length - totalOf(kept.map(({ senses: held }) => held.length)),
    unassignedWords:
      occurrences.length -
      totalOf(kept.map(({ wordMorphemeIds }) => wordMorphemeIds.length)),
  };
}

/** Merges senses whose centroids reach `threshold` in cosine, the closest pair first, until none do; a merged sense's centroid comes from all its members. */
export function mergeSimilarSenses(
  senses: readonly (readonly EmbeddedSense[])[],
  threshold = MERGE_SIMILARITY,
): (readonly EmbeddedSense[])[] {
  const centroids = senses.map((members, index) =>
    centroidOf(
      index,
      members.reduce<number[]>(
        (sum, { vector }) => add(sum, unitVector(vector)),
        [],
      ),
    ),
  );
  const closest = centroids
    .flatMap((left, at) =>
      centroids.slice(at + 1).map((right) => ({
        at,
        other: right.label,
        similarity: centroidSimilarity(left, right),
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

  return mergeSimilarSenses(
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
export function partsOfSpeechOf(
  cluster: InducedCluster,
  occurrences: readonly MorphemeOccurrence[],
): string[] {
  const wanted = new Set(cluster.wordMorphemeIds);

  return selectedPartsOfSpeech(
    occurrences.flatMap(({ basePartOfSpeech, wordMorphemeId }) =>
      wanted.has(wordMorphemeId) && basePartOfSpeech !== null
        ? [basePartOfSpeech]
        : [],
    ),
  );
}

/** The clusters against a morpheme's stored senses: a stored sense of the same members is kept, at the cluster's new position. */
export function planClusters(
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
      partsOfSpeech: partsOfSpeechOf(cluster, occurrences),
      position,
      signature,
    };
  });
}

/** The parts of speech making up at least `share` of the list, the commonest first, ties by name. */
export function selectedPartsOfSpeech(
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
export function unitVector(vector: readonly number[]): number[] {
  const length = Math.sqrt(dot(vector, vector));

  return length === 0 ? [...vector] : vector.map((value) => value / length);
}

// 🔏 Private Functions

/** Assigns occurrences, dropping the thinnest cluster until all have enough words. */
function assignStable(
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
  const chosen = chooseClusters(senses, occurrences, clusters);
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
    : assignStable(
        context,
        clusters.filter((_, index) => index !== words.lastIndexOf(thinnest)),
      );
}

/** The cluster with most of a word's senses, ties to the earliest sense. */
function bestCluster(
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
function candidateClusters(
  senses: readonly EmbeddedSense[],
  threshold: number,
): (readonly EmbeddedSense[])[] {
  return mergeSimilarSenses(
    clusterVectors(
      senses.map(({ vector }) => vector),
      threshold,
    ).map((indexes) =>
      indexes.flatMap((index) => senses.slice(index, index + 1)),
    ),
  ).toSorted(compareClusters);
}

/** The cluster each occurrence is assigned to, if any. */
function chooseClusters(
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
    index: bestCluster(
      senses.filter((sense) => sense.wordId === wordId),
      clusterOf,
    ),
    wordId,
    wordMorphemeId,
  }));
}

/** The cluster with the most words first, then the smallest sense id. */
function compareClusters(
  left: readonly EmbeddedSense[],
  right: readonly EmbeddedSense[],
): number {
  return (
    wordCount(right) - wordCount(left) ||
    smallestId(left).localeCompare(smallestId(right), "en")
  );
}

/** Indexes grouped by label, ordered by each group's first index. */
function groupsOf(items: readonly LabelledVector[]): number[][] {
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
function inducedCluster(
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
function leaderItems(
  units: readonly (readonly number[])[],
  threshold: number,
): LabelledVector[] {
  const centroids: Centroid[] = [];

  return units.map((unit) => {
    const nearest = nearestCentroid(unit, centroids, centroids.length);
    const label =
      nearest.similarity >= threshold ? nearest.label : centroids.length;
    const joined = centroids[label];

    centroids[label] = centroidOf(
      label,
      joined === undefined ? [...unit] : add(joined.sum, unit),
    );

    return { label, unit };
  });
}

/** Merges what reaches `threshold` and settles, again and again, until a merge changes nothing. */
function mergeAndSettle(
  items: readonly LabelledVector[],
  threshold: number,
  passes: number,
): readonly LabelledVector[] {
  const merged = mergeClusters(items, threshold);

  return merged.every(({ label }, index) => label === items[index]?.label)
    ? items
    : mergeAndSettle(settle(merged, passes), threshold, passes);
}

// A word with no sense in a kept cluster joins the cluster nearest to any of its
// senses by cosine to the centroid; one with no embedded sense stays unassigned.
/** Gives each occurrence its word sense: the one nearest its cluster, or the nearest cluster. */
function nearestClusters(
  senses: readonly EmbeddedSense[],
  live: readonly (readonly EmbeddedSense[])[],
  chosen: readonly Choice[],
): Choice[] {
  const centroids = live.map((members, index) =>
    centroidOf(
      index,
      members.reduce<number[]>(
        (sum, { vector }) => add(sum, unitVector(vector)),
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
              : dot(unitVector(sense.vector), centroid.sum) / centroid.length,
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
      : { ...choice, index: best.centroid.label, senseId: best.sense.senseId };
  });
}

/** Each vector moved to its nearest centroid, the lowest label on a tie. */
function reassign(items: readonly LabelledVector[]): LabelledVector[] {
  const centroids = centroidsOf(items);

  return items.map(({ label, unit }) => ({
    label: nearestCentroid(unit, centroids, label).label,
    unit,
  }));
}

/** Reassigns each vector to its nearest centroid until none moves or the passes run out. */
function settle(
  items: readonly LabelledVector[],
  passes: number,
): LabelledVector[] {
  const next = reassign(items);
  const moved = next.some(({ label }, index) => label !== items[index]?.label);

  return passes <= 0 || !moved ? next : settle(next, passes - 1);
}

/** The smallest sense id of a cluster. */
function smallestId(senses: readonly EmbeddedSense[]): string {
  return senses
    .map(({ senseId }) => senseId)
    .reduce((smallest, id) =>
      id.localeCompare(smallest, "en") < 0 ? id : smallest,
    );
}

/** The total of some counts. */
function totalOf(counts: readonly number[]): number {
  return counts.reduce((total, count) => total + count, 0);
}

/** How many different words the senses belong to. */
function wordCount(senses: readonly EmbeddedSense[]): number {
  return new Set(senses.map(({ wordId }) => wordId)).size;
}
