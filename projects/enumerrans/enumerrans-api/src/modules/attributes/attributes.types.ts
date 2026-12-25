import type { LevelRow } from "../numbers-query/numbers-query.types";
import type {
  EnumerransAttributeEntity,
  EnumerransAttributesEntity,
} from "./attributes.entities";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** An attribute as the constants alone define it. */
export type AttributeDefinition = Omit<
  GraphQLData<EnumerransAttributeEntity>,
  "buckets" | "count" | "isDisabled"
>;

/** The whole answer before any count or bucket is asked. */
export type AttributeDefinitions = Omit<
  GraphQLData<EnumerransAttributesEntity>,
  "attributes"
> & { attributes: AttributeDefinition[] };

/** A row of `BUCKETS_SQL`: one bucket of one set, and its numbers. */
export type BucketRow = Pick<LevelRow, "count" | "slug"> &
  Readonly<{ set: string }>;

/** What a tag, or none, adds to a catalog attribute. */
export type TagAttribute = Pick<
  AttributeDefinition,
  "furtherParents" | "isFilterable" | "isTag" | "oeis" | "parent"
>;

/** The one row of `TAG_COUNTS_SQL`: the numbers in all, and each tag's. */
export type TagCountsRow = Readonly<Record<string, number>>;
