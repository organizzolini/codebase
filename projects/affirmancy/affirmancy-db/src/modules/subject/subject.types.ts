// 🏷️ Types

import type { LookupBase } from "./modules/lookup-base/lookup-base.entity";
import type { SubjectDetail } from "./modules/subject-detail/subject-detail.entity";
import type { Subject } from "./modules/subject/subject.entity";

/** One typed row to seed; `values` states every link. */
export interface DetailSeed<Detail extends SubjectDetail> {
  readonly entity: new () => Detail;
  readonly subject: Subject;
  readonly values?: Partial<Detail>;
}

/** A lookup row, as seeded; its slug derives from `name`, and it matches by slug. */
export interface LookupSeed<
  Lookup extends LookupBase = LookupBase,
> extends SymbolicSeed {
  readonly columns?: Partial<Omit<Lookup, keyof LookupBase>>;
  /** The display name in Title Case. */
  readonly name: string;
}

/** A category whose typed row adds no column. */
export interface PlainCategory<Detail extends SubjectDetail> {
  readonly entity: new () => Detail;
  readonly seeds: readonly SubjectSeed[];
  readonly slug: string;
}

/** A kind of subject, as seeded. */
export interface SubjectCategorySeed {
  /** The display name in Title Case. */
  readonly name: string;
  /** Only when it differs from the slug of the name; it is the seed key. */
  readonly slug?: string;
}

/** A subject, as seeded; it matches by category and slug. */
export interface SubjectSeed extends SymbolicSeed {
  /** The display name in Title Case. */
  readonly name: string;
  /** The subject's rank within its category; unique there. */
  readonly rank: number;
  /** The seed key; state it only when it differs from the slug of the name. */
  readonly slug?: string;
}

/** The four optional columns every subject and lookup row carries. */
export interface SymbolicSeed {
  readonly emoji?: null | string;
  /** The full URL; expand abbreviated links before seeding. */
  readonly link?: null | string;
  readonly meaning?: null | string;
  readonly symbol?: null | string;
}
