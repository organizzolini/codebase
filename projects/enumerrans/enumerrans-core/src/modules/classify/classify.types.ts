import type { DivisorSieve } from "../sieves/sieves.types";

// 🏷️ Types

/** A range's precomputed tables, built once by `createRangeContext`. */
export interface RangeContext extends DivisorSieve {
  /** The colossally abundant numbers up to max. */
  readonly colossallyAbundant: ReadonlySet<number>;
  /** The highly composite numbers up to max. */
  readonly highlyComposite: ReadonlySet<number>;
  /** Largest n the context classifies. */
  readonly max: number;
  /** Flags each value some s(m) takes, up to max + 1. */
  readonly reached: Uint8Array;
  /** Flags the semi-perfect numbers. */
  readonly semiPerfect: Uint8Array;
  /** The superabundant numbers up to max. */
  readonly superabundant: ReadonlySet<number>;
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
  | "magnitude-1-9"
  | "magnitude-10-99"
  | "magnitude-100-999"
  | "magnitude-1000-9999"
  | "magnitude-10000-99999"
  | "magnitude-100000-999999"
  | "magnitude-1000000-9999999"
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
