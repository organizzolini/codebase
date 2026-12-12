import type {
  Centroid,
  LabelledVector,
} from "../../cluster-affix-senses.types";

// 🌎 Public Functions

/** The sum of two vectors, the shorter one zero-padded. */
export function add(
  left: readonly number[],
  right: readonly number[],
): number[] {
  return Array.from(
    { length: Math.max(left.length, right.length) },
    (_, index) => (left[index] ?? 0) + (right[index] ?? 0),
  );
}

/** A centroid of a label and its sum. */
export function centroidOf(label: number, sum: number[]): Centroid {
  return { label, length: Math.sqrt(dot(sum, sum)), sum };
}

/** Cosine of two centroids; zero when either has no length. */
export function centroidSimilarity(left: Centroid, right: Centroid): number {
  const length = left.length * right.length;

  return length === 0 ? 0 : dot(left.sum, right.sum) / length;
}

/** The centroid of each label, in label order. */
export function centroidsOf(items: readonly LabelledVector[]): Centroid[] {
  const sums = new Map<number, number[]>();

  for (const { label, unit } of items) {
    const sum = sums.get(label);

    sums.set(label, sum === undefined ? [...unit] : add(sum, unit));
  }

  return [...sums.entries()]
    .toSorted(([left], [right]) => left - right)
    .map(([label, sum]) => centroidOf(label, sum));
}

/** The sum of products of two vectors' components, a missing one counting as zero. */
export function dot(left: readonly number[], right: readonly number[]): number {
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

  return first + second + third + fourth + productsFrom(left, right, stop);
}

/** The centroid a unit vector is closest to; the lowest label on a tie, `fallback` if none. */
export function nearestCentroid(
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

// 🔏 Private Functions

/** The sum of products from an index to the end of the shorter vector. */
function productsFrom(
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
