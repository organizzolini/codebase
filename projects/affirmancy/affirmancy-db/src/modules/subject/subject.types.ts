// 🏷️ Types

import type { LookupBase } from "./modules/lookup-base/lookup-base.entity";
import type { Subject } from "./modules/subject/subject.entity";

/** A seeded lookup row, matched by the slug of its name. */
export interface LookupSeed<
  Lookup extends LookupBase = LookupBase,
> extends SymbolicSeed {
  readonly columns?: Partial<Omit<Lookup, keyof LookupBase>>;
  /** The display name in Title Case. */
  readonly name: string;
}

/** The columns a kind of subject adds to the shared ones. */
export type SubjectColumns<Kind extends Subject> = Partial<
  Omit<Kind, keyof Subject>
>;

/** A kind of subject: its entity and its columns for each seed. */
export interface SubjectKind<Kind extends Subject, Seed extends SubjectSeed> {
  /** States every column of the kind for a seed, links included. */
  readonly columnsOf?: (seed: Seed) => SubjectColumns<NoInfer<Kind>>;
  readonly entity: new () => Kind;
}

/** A subject, as seeded; it matches by slug within its table. */
export interface SubjectSeed extends SymbolicSeed {
  /** The display name in Title Case. */
  readonly name: string;
  /** The subject's rank within its type; unique there. */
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
