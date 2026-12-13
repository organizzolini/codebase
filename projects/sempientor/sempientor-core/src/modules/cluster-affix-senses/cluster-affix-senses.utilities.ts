import { MAX_SETTLE_PASSES } from "./cluster-affix-senses.constants";

import type {
  AttestedPart,
  Centroid,
  Choice,
  ClusterOptions,
  EmbeddedSense,
  InducedCluster,
  InducedClusters,
  LabelledVector,
} from "./cluster-affix-senses.types";

// 🌎 Public Functions

// A vector shorter than another counts as zero in the dimensions it lacks.
/** Groups vectors by cosine: leader pass, settle, merge pairs at or above `threshold`. */
export function clusterVectors(
  vectors: readonly (readonly number[])[],
  threshold: number,
  maximumPasses = MAX_SETTLE_PASSES,
): number[][] {
  let items = settle(
    leaderItems(
      vectors.map((vector) => unitVector(vector)),
      threshold,
    ),
    maximumPasses,
  );

  for (;;) {
    const pair = closestPair(centroidsOf(items));

    if (pair === undefined || pair.similarity < threshold) {
      return groupsOf(items);
    }

    // shortcut: every merge recomputes the centroids and searches all pairs, about
    // merges x clusters^2 x dimensions, and the caller holds every sense in memory.
    // Fine to a few thousand senses per affix; split or sample a larger one first.
    items = settle(
      items.map(({ label, unit }) => ({
        label: label === pair.right ? pair.left : label,
        unit,
      })),
      maximumPasses,
    );
  }
}

/** Clusters senses and assigns each occurrence to one cluster of enough assigned words. */
export function induceClusters(
  senses: readonly EmbeddedSense[],
  parts: readonly AttestedPart[],
  { minimumWords, threshold }: ClusterOptions,
): InducedClusters {
  const candidates = candidateClusters(senses, threshold);
  const wordy = candidates.filter(
    (members) => wordCount(members) >= minimumWords,
  );
  const stable = assignStable({ minimumWords, parts, senses }, wordy);
  const { live } = stable;
  const chosen = nearestClusters(senses, live, stable.chosen);
  const kept = assembleClusters(live, chosen);

  const placed = placedCounts(kept);

  return {
    clusters: kept,
    droppedForAssignment: wordy.length - live.length,
    droppedForWords: candidates.length - wordy.length,
    outlierSenses: senses.length - placed.senses,
    unassignedParts: parts.length - placed.parts,
  };
}

/** A vector scaled to length one; a zero vector stays zero. */
export function unitVector(vector: readonly number[]): number[] {
  const length = Math.sqrt(dot(vector, vector));

  return length === 0 ? [...vector] : vector.map((value) => value / length);
}

// 🔏 Private Functions

/** The sum of two vectors, the shorter one zero-padded. */
function add(left: readonly number[], right: readonly number[]): number[] {
  return Array.from(
    { length: Math.max(left.length, right.length) },
    (_, index) => (left[index] ?? 0) + (right[index] ?? 0),
  );
}

/** Each live cluster with the occurrences chosen for it, in part order. */
function assembleClusters(
  live: readonly (readonly EmbeddedSense[])[],
  chosen: readonly Choice[],
): InducedCluster[] {
  return live.map((members, index) => {
    const assignments = chosen
      .flatMap(({ index: at, partId, senseId }) =>
        at === index && senseId !== undefined
          ? [{ partId, wordSenseId: senseId }]
          : [],
      )
      .toSorted(
        (left, right) =>
          Number(left.partId > right.partId) -
          Number(left.partId < right.partId),
      );

    return {
      assignments,
      partIds: assignments.map(({ partId }) => partId),
      senses: members,
    };
  });
}

/** Assigns occurrences, dropping the thinnest cluster until all have enough words. */
function assignStable(
  context: {
    minimumWords: number;
    parts: readonly AttestedPart[];
    senses: readonly EmbeddedSense[];
  },
  clusters: readonly (readonly EmbeddedSense[])[],
): {
  chosen: Choice[];
  live: readonly (readonly EmbeddedSense[])[];
} {
  const { minimumWords, parts, senses } = context;
  const chosen = chooseClusters(senses, parts, clusters);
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

/** The groups of senses whose vectors cluster at `threshold`, the widest first. */
function candidateClusters(
  senses: readonly EmbeddedSense[],
  threshold: number,
): EmbeddedSense[][] {
  return clusterVectors(
    senses.map(({ vector }) => vector),
    threshold,
  )
    .map((indexes) =>
      indexes.flatMap((index) => senses.slice(index, index + 1)),
    )
    .toSorted(compareClusters);
}

/** A centroid of a label and its sum. */
function centroidOf(label: number, sum: number[]): Centroid {
  return { label, length: Math.sqrt(dot(sum, sum)), sum };
}

/** Cosine of two centroids; zero when either has no length. */
function centroidSimilarity(left: Centroid, right: Centroid): number {
  const length = left.length * right.length;

  return length === 0 ? 0 : dot(left.sum, right.sum) / length;
}

/** The centroid of each label, in label order. */
function centroidsOf(items: readonly LabelledVector[]): Centroid[] {
  const sums = new Map<number, number[]>();

  for (const { label, unit } of items) {
    const sum = sums.get(label);

    sums.set(label, sum === undefined ? [...unit] : add(sum, unit));
  }

  return [...sums.entries()]
    .toSorted(([left], [right]) => left - right)
    .map(([label, sum]) => centroidOf(label, sum));
}

/** The cluster each occurrence is assigned to, if any. */
function chooseClusters(
  senses: readonly EmbeddedSense[],
  parts: readonly AttestedPart[],
  clusters: readonly (readonly EmbeddedSense[])[],
): Choice[] {
  const clusterOf = new Map(
    clusters.flatMap((members, index) =>
      members.map(({ senseId }) => [senseId, index] as const),
    ),
  );

  return parts.map(({ partId, wordId }) => ({
    index: bestCluster(
      senses.filter((sense) => sense.wordId === wordId),
      clusterOf,
    ),
    partId,
    wordId,
  }));
}

/** The most similar pair of centroids, the lowest labels first on a tie. */
function closestPair(
  centroids: readonly Centroid[],
): undefined | { left: number; right: number; similarity: number } {
  let best: undefined | { left: number; right: number; similarity: number };

  for (const [index, left] of centroids.entries()) {
    for (const right of centroids.slice(index + 1)) {
      const similarity = centroidSimilarity(left, right);

      if (best === undefined || similarity > best.similarity) {
        best = { left: left.label, right: right.label, similarity };
      }
    }
  }

  return best;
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

/** The sum of products of two vectors' components, a missing one counting as zero. */
function dot(left: readonly number[], right: readonly number[]): number {
  return left.reduce(
    (total, value, index) => total + value * (right[index] ?? 0),
    0,
  );
}

/** Indexes grouped by label, ordered by each group's first index. */
function groupsOf(items: readonly LabelledVector[]): number[][] {
  const groups = new Map<number, number[]>();

  for (const [index, { label }] of items.entries()) {
    groups.set(label, [...(groups.get(label) ?? []), index]);
  }

  return [...groups.values()];
}

/** One pass in order: join the nearest cluster at `threshold` or lead a new one. */
function leaderItems(
  units: readonly (readonly number[])[],
  threshold: number,
): LabelledVector[] {
  let centroids: Centroid[] = [];

  return units.map((unit) => {
    const nearest = nearestCentroid(unit, centroids, centroids.length);
    const label =
      nearest.similarity >= threshold ? nearest.label : centroids.length;

    centroids =
      label === centroids.length
        ? [...centroids, centroidOf(label, [...unit])]
        : centroids.map((centroid) =>
            centroid.label === label
              ? centroidOf(label, add(centroid.sum, unit))
              : centroid,
          );

    return { label, unit };
  });
}

/** The centroid a unit vector is closest to; the lowest label on a tie, `fallback` if none. */
function nearestCentroid(
  unit: readonly number[],
  centroids: readonly Centroid[],
  fallback: number,
): { label: number; similarity: number } {
  let best = { label: fallback, similarity: Number.NEGATIVE_INFINITY };

  for (const { label, length, sum } of centroids) {
    const similarity = length === 0 ? 0 : dot(unit, sum) / length;

    if (similarity > best.similarity) {
      best = { label, similarity };
    }
  }

  return best;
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

/** How many senses and occurrences the clusters hold in all. */
function placedCounts(clusters: readonly InducedCluster[]): {
  parts: number;
  senses: number;
} {
  return {
    parts: totalOf(clusters.map(({ partIds }) => partIds.length)),
    senses: totalOf(clusters.map(({ senses: held }) => held.length)),
  };
}

/** Reassigns each vector to its nearest centroid until none moves or the passes run out. */
function settle(
  items: readonly LabelledVector[],
  passes: number,
): LabelledVector[] {
  const centroids = centroidsOf(items);
  const next = items.map(({ label, unit }) => ({
    label: nearestCentroid(unit, centroids, label).label,
    unit,
  }));
  const labels = (list: readonly LabelledVector[]): string =>
    list.map((item) => item.label).join(",");

  return passes <= 0 || labels(next) === labels(items)
    ? next
    : settle(next, passes - 1);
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
