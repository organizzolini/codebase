import type { EnumerransAttributeEntity } from "./attributes.entities";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** What a tag, or none, adds to a catalog attribute. */
export type TagAttribute = Pick<
  GraphQLData<EnumerransAttributeEntity>,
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
