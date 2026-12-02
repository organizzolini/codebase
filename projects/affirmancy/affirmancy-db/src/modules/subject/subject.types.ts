// 🏷️ Types

import type { LookupBase } from "./lookup-base.entity";
import type { SubjectDetail } from "./subject-detail.entity";
import type { Subject } from "./subject.entity";

/** One typed row to seed for a subject; `values` states every link and column the entity adds. */
export interface DetailSeed<Detail extends SubjectDetail> {
  readonly entity: new () => Detail;
  readonly subject: Subject;
  readonly values?: Partial<Detail>;
}

/**
 * A lookup row, as seeded. It matches an existing row by `name`. Omitted
 * symbolic fields seed as null, so the seed always states the whole row. A
 * lookup that adds columns of its own states them in `columns`.
 */
export interface LookupSeed<
  Lookup extends LookupBase = LookupBase,
> extends SymbolicSeed {
  readonly columns?: Partial<Omit<Lookup, keyof LookupBase>>;
  readonly name: string;
}

/** A category whose typed row adds no column: its subjects, and the entity holding them. */
export interface PlainCategory<Detail extends SubjectDetail> {
  readonly entity: new () => Detail;
  readonly seeds: readonly SubjectSeed[];
  readonly slug: string;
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
