// 🏷️ Types

import type { TagSlug } from "../classify/classify.types";

/** One kind's fates, indexed by number. */
export interface FateTable {
  /** Distinct terms after the first, or -1 where there is none. */
  lengths: Int16Array;
  /** Each fate tag's code, 0 until known. */
  tags: Uint8Array;
}

/** Where a sequence ends, and how long it takes. */
export interface SequenceFate {
  /** Null when the sequence is open or passes the search limit. */
  length: null | number;
  tag: TagSlug;
}

/** Each kind's fates for every number of a range. */
export type SequenceFates = Record<SequenceKind, FateTable>;

/** The rule: sigma(n) - n, or one less for quasi-aliquot. */
export type SequenceKind = "aliquot" | "quasi-aliquot";

/** What a walk reads and fills while it settles one kind. */
export interface SequenceWalk {
  /** The length of the cycle each known cycle member is in. */
  cycleLengths: Map<number, number>;
  kind: SequenceKind;
  primes: Int32Array;
  /** The fate tag of each published root. */
  published: ReadonlyMap<number, TagSlug>;
  table: FateTable;
}
