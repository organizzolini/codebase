// 🏷️ Types

/** A range's precomputed tables, built once by `createRangeContext`. */
export interface RangeContext {
  /** s(n) = sigma(n) - n for n = 1 to max, indexed by n. */
  readonly aliquot: Float64Array;
  /** The colossally abundant numbers up to max. */
  readonly colossallyAbundant: ReadonlySet<number>;
  /** d(n) for n = 1 to max, indexed by n. */
  readonly divisorCount: Float64Array;
  /** The highly composite numbers up to max. */
  readonly highlyComposite: ReadonlySet<number>;
  /** Largest n the context classifies. */
  readonly max: number;
  /** Flags each value some s(m) takes, up to max + 1. */
  readonly reached: Uint8Array;
  /** sigma(n) for n = 1 to max, indexed by n. */
  readonly sigma: Float64Array;
  /** The superabundant numbers up to max. */
  readonly superabundant: ReadonlySet<number>;
}

/** One segment of the untouchable sieve. */
export interface SieveSegment {
  /** Number of m values in the segment. */
  readonly length: number;
  /** The first m of the segment. */
  readonly low: number;
  /** Each m's part not yet divided by the sieved primes. */
  readonly rest: Float64Array;
  /** The product of the sigma factors divided out so far. */
  readonly sigma: Float64Array;
}

/** A tag a number can carry: kebab-case, one per classification. */
export type TagSlug =
  | "abundant"
  | "almost-perfect"
  | "amicable"
  | "aspiring"
  | "betrothed"
  | "bi-unitary-perfect"
  | "colossally-abundant"
  | "composite"
  | "deficient"
  | "friendliness-unknown"
  | "friendly"
  | "harmonic"
  | "hemi-perfect"
  | "highly-composite"
  | "infinitary-perfect"
  | "magnitude-1-10"
  | "magnitude-11-100"
  | "magnitude-101-1000"
  | "magnitude-1001-10000"
  | "magnitude-10001-100000"
  | "magnitude-100001-1000000"
  | "mersenne-prime"
  | "multi-perfect"
  | "near-perfect"
  | "perfect"
  | "prime"
  | "primitive-abundant"
  | "quad-perfect"
  | "quasi-abundant"
  | "quasi-aspiring"
  | "quasi-deficient"
  | "quasi-perfect"
  | "quasi-sociable"
  | "quasi-socially-aspiring"
  | "quasi-terminates"
  | "quasi-touchable"
  | "quasi-unresolved"
  | "quasi-untouchable"
  | "robin-violator"
  | "semi-perfect"
  | "sociable"
  | "socially-aspiring"
  | "solitary"
  | "sublime"
  | "superabundant"
  | "terminates"
  | "touchable"
  | "tri-perfect"
  | "unit"
  | "unitary-perfect"
  | "unresolved"
  | "untouchable"
  | "weird";
