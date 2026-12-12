/**
 * Merges the single closest pair of cluster sums, the lowest labels first on a tie, again
 * and again while that pair is at or above `threshold`; returns each vector's label.
 */
export function referenceMerge(
  vectors: readonly (readonly number[])[],
  labels: readonly number[],
  threshold: number,
): number[] {
  let current = [...labels];

  for (;;) {
    const pair = closest(vectors, current);

    if (pair === undefined || pair.similarity < threshold) {
      return current;
    }

    current = current.map((label) =>
      label === pair.right ? pair.left : label,
    );
  }
}

/** The most similar pair of cluster sums, the lowest labels first on a tie. */
function closest(
  vectors: readonly (readonly number[])[],
  labels: readonly number[],
): undefined | { left: number; right: number; similarity: number } {
  const sorted = [...sums(vectors, labels).entries()].toSorted(
    ([left], [right]) => left - right,
  );
  let best: undefined | { left: number; right: number; similarity: number };

  for (const [at, [left, leftSum]] of sorted.entries()) {
    for (const [right, rightSum] of sorted.slice(at + 1)) {
      const similarity = cosine(leftSum, rightSum);

      if (best === undefined || similarity > best.similarity) {
        best = { left, right, similarity };
      }
    }
  }

  return best;
}

/** The cosine of two vectors, zero when either has no length. */
function cosine(left: readonly number[], right: readonly number[]): number {
  let total = 0;
  let leftSquares = 0;
  let rightSquares = 0;

  for (const [index, value] of left.entries()) {
    total += value * (right[index] ?? 0);
    leftSquares += value * value;
  }

  for (const value of right) {
    rightSquares += value * value;
  }

  const length = Math.sqrt(leftSquares) * Math.sqrt(rightSquares);

  return length === 0 ? 0 : total / length;
}

/** The sum of each label's vectors, by label. */
function sums(
  vectors: readonly (readonly number[])[],
  labels: readonly number[],
): Map<number, number[]> {
  const result = new Map<number, number[]>();

  for (const [index, vector] of vectors.entries()) {
    const sum = result.get(labels[index] ?? 0) ?? [];

    for (const [at, value] of vector.entries()) {
      sum[at] = (sum[at] ?? 0) + value;
    }

    result.set(labels[index] ?? 0, sum);
  }

  return result;
}
