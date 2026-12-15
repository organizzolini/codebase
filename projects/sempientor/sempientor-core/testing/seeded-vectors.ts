/** Vectors scattered around seeded centers: `spread` of 1 puts each at about 45 degrees. */
export function seededBlobs(options: {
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
export function seededRandom(seed: number): () => number {
  let state = seed;

  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;

    return (state / 4_294_967_296) * 2 - 1;
  };
}

/** Vectors of seeded noise, each shifted along the first axis by `shared`, scaled by `spread`. */
export function seededVectors(options: {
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

/** A vector as the text Postgres reads into a `halfvec`. */
export function vectorLiteral(vector: readonly number[]): string {
  return `[${vector.join(",")}]`;
}
