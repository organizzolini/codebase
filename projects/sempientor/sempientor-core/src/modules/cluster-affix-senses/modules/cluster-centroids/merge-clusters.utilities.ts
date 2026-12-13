import {
  add,
  centroidOf,
  centroidSimilarity,
  centroidsOf,
} from "./centroid.utilities";

import type {
  Centroid,
  LabelledVector,
  MergeState,
} from "../../cluster-affix-senses.types";

// 🌎 Public Functions

/** Merges the most similar pair of centroids, lowest labels first on a tie, while at `threshold`. */
export function mergeClusters(
  items: readonly LabelledVector[],
  threshold: number,
): LabelledVector[] {
  const state = startMerge(centroidsOf(items));
  const indexes = new Map(
    state.centroids.map(({ label }, index) => [label, index] as const),
  );
  const parents = state.centroids.map((_, index) => index);

  for (
    let pair = mostSimilar(state);
    pair !== undefined && pair.similarity >= threshold;
    pair = mostSimilar(state)
  ) {
    parents[pair.right] = pair.left;
    mergePair(state, pair.left, pair.right);
  }

  return items.map(({ label, unit }) => ({
    label:
      state.centroids[rootOf(parents, indexes.get(label) ?? 0)]?.label ?? label,
    unit,
  }));
}

// 🔏 Private Functions

/** Merges `right` into `left`, recomputing only the similarities that involve `left`. */
function mergePair(state: MergeState, left: number, right: number): void {
  const { alive, centroids, nearest } = state;
  const lower = centroids[left];
  const higher = centroids[right];

  alive[right] = false;
  nearest[right] = undefined;

  if (lower !== undefined && higher !== undefined) {
    centroids[left] = centroidOf(lower.label, add(lower.sum, higher.sum));
  }

  for (const [other, isAlive] of alive.entries()) {
    if (isAlive && other !== left) {
      setSimilarity(state, Math.min(other, left), Math.max(other, left));
    }
  }

  for (const [row, isAlive] of alive.entries()) {
    if (isAlive) {
      refreshNearest(state, row, left);
    }
  }
}

/** The live pair with the most similar centroids, the lowest labels first on a tie. */
function mostSimilar(
  state: MergeState,
): undefined | { left: number; right: number; similarity: number } {
  let best: undefined | { left: number; right: number; similarity: number };

  for (const [left, right] of state.nearest.entries()) {
    const similarity =
      right === undefined ? undefined : pairSimilarity(state, left, right);

    if (
      right !== undefined &&
      similarity !== undefined &&
      (best === undefined || similarity > best.similarity)
    ) {
      best = { left, right, similarity };
    }
  }

  return best;
}

/** Sets the nearest live cluster of a higher label to a row, the lowest on a tie. */
function nearestAbove(state: MergeState, row: number): void {
  let best: number | undefined;

  for (let column = row + 1; column < state.centroids.length; column += 1) {
    if (
      state.alive[column] === true &&
      (best === undefined ||
        pairSimilarity(state, row, column) > pairSimilarity(state, row, best))
    ) {
      best = column;
    }
  }

  state.nearest[row] = best;
}

/** The stored cosine of two live clusters, the lower label first. */
function pairSimilarity(state: MergeState, low: number, high: number): number {
  return state.similarities[low * state.centroids.length + high] ?? 0;
}

/** Points a row at the new cluster `left` if it is now closer, or looks again when a row lost its partner. */
function refreshNearest(state: MergeState, row: number, left: number): void {
  const partner = state.nearest[row];
  const lost = partner !== undefined && !state.alive[partner];

  if (row === left || lost || partner === left) {
    nearestAbove(state, row);
  } else if (row < left) {
    const current =
      partner === undefined ? -1 : pairSimilarity(state, row, partner);
    const candidate = pairSimilarity(state, row, left);

    if (
      candidate > current ||
      (candidate === current && partner !== undefined && left < partner)
    ) {
      state.nearest[row] = left;
    }
  }
}

/** The lowest label a merged label ended up under. */
function rootOf(parents: readonly number[], label: number): number {
  let root = label;

  while ((parents[root] ?? root) !== root) {
    root = parents[root] ?? root;
  }

  return root;
}

/** Stores the cosine of two clusters' current centroids. */
function setSimilarity(state: MergeState, low: number, high: number): void {
  const lower = state.centroids[low];
  const higher = state.centroids[high];

  state.similarities[low * state.centroids.length + high] =
    lower === undefined || higher === undefined
      ? 0
      : centroidSimilarity(lower, higher);
}

/** Every pair's cosine, and each cluster's nearest partner of a higher label. */
function startMerge(centroids: Centroid[]): MergeState {
  const state: MergeState = {
    alive: centroids.map(() => true),
    centroids,
    nearest: [],
    similarities: new Float64Array(centroids.length * centroids.length),
  };

  for (let low = 0; low < centroids.length; low += 1) {
    for (let high = low + 1; high < centroids.length; high += 1) {
      setSimilarity(state, low, high);
    }

    nearestAbove(state, low);
  }

  return state;
}
