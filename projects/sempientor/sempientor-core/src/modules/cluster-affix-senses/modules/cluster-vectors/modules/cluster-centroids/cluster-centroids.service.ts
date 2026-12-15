import { Injectable } from "@nestjs/common";

import type {
  Centroid,
  LabelledVector,
  MergeState,
} from "../../../../cluster-affix-senses.types";

/**
 * Sums, compares and merges the centroids of labelled unit vectors: the
 * arithmetic under clustering, with no database and no model behind it.
 */
@Injectable()
export class ClusterCentroidsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Merges `right` into `left`, recomputing only the similarities that involve `left`. */
  private mergePair(state: MergeState, left: number, right: number): void {
    const { alive, centroids, nearest } = state;
    const lower = centroids[left];
    const higher = centroids[right];

    alive[right] = false;
    nearest[right] = undefined;

    if (lower !== undefined && higher !== undefined) {
      centroids[left] = this.centroidOf(
        lower.label,
        this.add(lower.sum, higher.sum),
      );
    }

    for (const [other, isAlive] of alive.entries()) {
      if (isAlive && other !== left) {
        this.setSimilarity(state, Math.min(other, left), Math.max(other, left));
      }
    }

    for (const [row, isAlive] of alive.entries()) {
      if (isAlive) {
        this.refreshNearest(state, row, left);
      }
    }
  }

  /** The live pair with the most similar centroids, the lowest labels first on a tie. */
  private mostSimilar(
    state: MergeState,
  ): undefined | { left: number; right: number; similarity: number } {
    let best: undefined | { left: number; right: number; similarity: number };

    for (const [left, right] of state.nearest.entries()) {
      const similarity =
        right === undefined
          ? undefined
          : this.pairSimilarity(state, left, right);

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
  private nearestAbove(state: MergeState, row: number): void {
    let best: number | undefined;

    for (let column = row + 1; column < state.centroids.length; column += 1) {
      if (
        state.alive[column] === true &&
        (best === undefined ||
          this.pairSimilarity(state, row, column) >
            this.pairSimilarity(state, row, best))
      ) {
        best = column;
      }
    }

    state.nearest[row] = best;
  }

  /** The stored cosine of two live clusters, the lower label first. */
  private pairSimilarity(state: MergeState, low: number, high: number): number {
    return state.similarities[low * state.centroids.length + high] ?? 0;
  }

  /** The sum of products from an index to the end of the shorter vector. */
  private productsFrom(
    left: readonly number[],
    right: readonly number[],
    start: number,
  ): number {
    let total = 0;

    for (
      let index = start;
      index < Math.min(left.length, right.length);
      index += 1
    ) {
      total += (left[index] ?? 0) * (right[index] ?? 0);
    }

    return total;
  }

  /** Points a row at the new cluster `left` if it is now closer, or looks again when a row lost its partner. */
  private refreshNearest(state: MergeState, row: number, left: number): void {
    const partner = state.nearest[row];
    const lost = partner !== undefined && !state.alive[partner];

    if (row === left || lost || partner === left) {
      this.nearestAbove(state, row);
    } else if (row < left) {
      const current =
        partner === undefined ? -1 : this.pairSimilarity(state, row, partner);
      const candidate = this.pairSimilarity(state, row, left);

      if (
        candidate > current ||
        (candidate === current && partner !== undefined && left < partner)
      ) {
        state.nearest[row] = left;
      }
    }
  }

  /** The lowest label a merged label ended up under. */
  private rootOf(parents: readonly number[], label: number): number {
    let root = label;

    while ((parents[root] ?? root) !== root) {
      root = parents[root] ?? root;
    }

    return root;
  }

  /** Stores the cosine of two clusters' current centroids. */
  private setSimilarity(state: MergeState, low: number, high: number): void {
    const lower = state.centroids[low];
    const higher = state.centroids[high];

    state.similarities[low * state.centroids.length + high] =
      lower === undefined || higher === undefined
        ? 0
        : this.centroidSimilarity(lower, higher);
  }

  /** Every pair's cosine, and each cluster's nearest partner of a higher label. */
  private startMerge(centroids: Centroid[]): MergeState {
    const state: MergeState = {
      alive: centroids.map(() => true),
      centroids,
      nearest: [],
      similarities: new Float64Array(centroids.length * centroids.length),
    };

    for (let low = 0; low < centroids.length; low += 1) {
      for (let high = low + 1; high < centroids.length; high += 1) {
        this.setSimilarity(state, low, high);
      }

      this.nearestAbove(state, low);
    }

    return state;
  }

  // 🌎 Public Methods

  /** The sum of two vectors, the shorter one zero-padded. */
  add(left: readonly number[], right: readonly number[]): number[] {
    return Array.from(
      { length: Math.max(left.length, right.length) },
      (_, index) => (left[index] ?? 0) + (right[index] ?? 0),
    );
  }

  /** A centroid of a label and its sum. */
  centroidOf(label: number, sum: number[]): Centroid {
    return { label, length: Math.sqrt(this.dot(sum, sum)), sum };
  }

  /** Cosine of two centroids; zero when either has no length. */
  centroidSimilarity(left: Centroid, right: Centroid): number {
    const length = left.length * right.length;

    return length === 0 ? 0 : this.dot(left.sum, right.sum) / length;
  }

  /** The centroid of each label, in label order. */
  centroidsOf(items: readonly LabelledVector[]): Centroid[] {
    const sums = new Map<number, number[]>();

    for (const { label, unit } of items) {
      const sum = sums.get(label);

      sums.set(label, sum === undefined ? [...unit] : this.add(sum, unit));
    }

    return [...sums.entries()]
      .toSorted(([left], [right]) => left - right)
      .map(([label, sum]) => this.centroidOf(label, sum));
  }

  /** The sum of products of two vectors' components, a missing one counting as zero. */
  dot(left: readonly number[], right: readonly number[]): number {
    const length = Math.min(left.length, right.length);
    const stop = length - (length % 4);
    let first = 0;
    let second = 0;
    let third = 0;
    let fourth = 0;

    for (let index = 0; index < stop; index += 4) {
      first += (left[index] ?? 0) * (right[index] ?? 0);
      second += (left[index + 1] ?? 0) * (right[index + 1] ?? 0);
      third += (left[index + 2] ?? 0) * (right[index + 2] ?? 0);
      fourth += (left[index + 3] ?? 0) * (right[index + 3] ?? 0);
    }

    return (
      first + second + third + fourth + this.productsFrom(left, right, stop)
    );
  }

  /** Merges the most similar pair of centroids, lowest labels first on a tie, while at `threshold`. */
  mergeClusters(
    items: readonly LabelledVector[],
    threshold: number,
  ): LabelledVector[] {
    const state = this.startMerge(this.centroidsOf(items));
    const indexes = new Map(
      state.centroids.map(({ label }, index) => [label, index] as const),
    );
    const parents = state.centroids.map((_, index) => index);

    for (
      let pair = this.mostSimilar(state);
      pair !== undefined && pair.similarity >= threshold;
      pair = this.mostSimilar(state)
    ) {
      parents[pair.right] = pair.left;
      this.mergePair(state, pair.left, pair.right);
    }

    return items.map(({ label, unit }) => ({
      label:
        state.centroids[this.rootOf(parents, indexes.get(label) ?? 0)]?.label ??
        label,
      unit,
    }));
  }

  /** The centroid a unit vector is closest to; the lowest label on a tie, `fallback` if none. */
  nearestCentroid(
    unit: readonly number[],
    centroids: readonly Centroid[],
    fallback: number,
  ): { label: number; similarity: number } {
    let best = { label: fallback, similarity: Number.NEGATIVE_INFINITY };

    for (const { label, length, sum } of centroids) {
      const similarity = length === 0 ? 0 : this.dot(unit, sum) / length;

      if (similarity > best.similarity) {
        best = { label, similarity };
      }
    }

    return best;
  }
}
