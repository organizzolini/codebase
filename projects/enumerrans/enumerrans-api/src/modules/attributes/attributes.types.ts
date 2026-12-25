import type { LevelRow } from "../numbers-query/numbers-query.types";
import type {
  EnumerransAttributeEntity,
  EnumerransAttributesEntity,
  EnumerransGroupingStepEntity,
} from "./attributes.entities";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** A root, attribute or value as the constants alone define it. */
export type AttributeDefinition = Omit<
  GraphQLData<EnumerransAttributeEntity>,
  "count" | "groupingSteps" | "isDisabled"
> & { groupingSteps: null | StepDefinition[] };

/** The whole answer before any count or bucket is asked. */
export type AttributeDefinitions = Omit<
  GraphQLData<EnumerransAttributesEntity>,
  "attributes"
> & { attributes: AttributeDefinition[] };

/** A row of `BUCKETS_SQL`: one bucket of one set, and its numbers. */
export type BucketRow = Pick<LevelRow, "count" | "slug"> &
  Readonly<{ set: string }>;

/** A grouping step as the constants define it. */
export type StepDefinition = Pick<
  GraphQLData<EnumerransGroupingStepEntity>,
  "name" | "note" | "slug"
>;

/** The one row of `TAG_COUNTS_SQL`: the numbers in all, and each value's. */
export type TagCountsRow = Readonly<Record<string, number>>;
