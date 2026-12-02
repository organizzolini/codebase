// 🏷️ Types

/**
 * A lookup row, as seeded. It matches an existing row by `name`. Omitted
 * symbolic fields seed as null, so the seed always states the whole row.
 */
export interface LookupSeed extends SymbolicSeed {
  readonly name: string;
}

/** A kind of subject, as seeded. */
export interface SubjectCategorySeed {
  readonly name: string;
  readonly slug: string;
}

/**
 * A subject, as seeded. It matches an existing row by category and `slug`.
 * Omitted symbolic fields seed as null, so the seed always states the whole row.
 */
export interface SubjectSeed extends SymbolicSeed {
  readonly name: string;
  /** The subject's place within its category; unique there. */
  readonly order: number;
  readonly slug: string;
}

/** The four optional columns every subject and lookup row carries. */
export interface SymbolicSeed {
  readonly emoji?: null | string;
  /** The full URL; expand abbreviated links before seeding. */
  readonly link?: null | string;
  readonly meaning?: null | string;
  readonly symbol?: null | string;
}
