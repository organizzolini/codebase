import type { LevelRow } from "../numbers-query/numbers-query.types";
import type {
  EnumerransAttributeEntity,
  EnumerransBucketEntity,
} from "./attributes.entities";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** A row of `BUCKETS_SQL`: one bucket of one set, and its numbers. */
export type BucketRow = Pick<LevelRow, "count" | "slug"> &
  Readonly<{ set: string }>;

/** What the copies hold: each bucket set's buckets and each tag's count. */
export interface CountedRows {
  buckets: ReadonlyMap<string, EnumerransBucketEntity[]>;
  counts: TagCountsRow;
}

/** What a tag, or none, adds to a catalog attribute. */
export type TagAttribute = Pick<
  GraphQLData<EnumerransAttributeEntity>,
  | "buckets"
  | "count"
  | "furtherParents"
  | "isDisabled"
  | "isFilterable"
  | "isTag"
  | "oeis"
  | "parent"
>;

/** The one row of `TAG_COUNTS_SQL`: the numbers in all, and each tag's. */
export type TagCountsRow = Readonly<Record<string, number>>;
