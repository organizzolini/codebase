/** The width of the stored vectors. */
export const WIDTH = 4096;

/** A vector along one axis, varied a little, to place a fixture sense for clustering. */
export function axis(dimension: number, variation: number): number[] {
  return sparse({ [dimension]: 1, [dimension + 10]: 0.05 * variation });
}

/** A unit vector at `angle` radians from `base`, toward `other`. */
export function rotate(
  base: number[],
  other: number[],
  angle: number,
): number[] {
  const along = other.reduce(
    (sum, value, index) => sum + value * (base[index] ?? 0),
    0,
  );
  const rest = other.map((value, index) => value - along * (base[index] ?? 0));
  const length = Math.hypot(...rest);

  return base.map(
    (value, index) =>
      Math.cos(angle) * value + Math.sin(angle) * ((rest[index] ?? 0) / length),
  );
}

/** A deterministic generator of numbers in minus one to one, from a seed. */
export function seededRandom(seed: number): () => number {
  let state = seed;

  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;

    return (state / 4_294_967_296) * 2 - 1;
  };
}

/** The vector with these dimensions set and every other zero. */
export function sparse(components: Record<number, number>): number[] {
  const vector = Array.from({ length: WIDTH }, () => 0);

  for (const [dimension, value] of Object.entries(components)) {
    vector[Number(dimension)] = value;
  }

  return vector;
}
