import type { AttributeIndex, AttributeNode } from "../../attributes.types";
import type { GraphQLData } from "@codebase/interface";
import type {
  Attribute,
  AttributeGroupingStep,
} from "@codebase/interface/attributes";

// 🏷️ Types

/** What the rows are made from. */
export interface AttributeRowsOptions {
  /** The events holding each value, by its id. */
  counts?: ReadonlyMap<string, number> | undefined;
  index: AttributeIndex;
}

/** What a derived filter or one of its values says of itself. */
export type DerivedRow = Pick<
  GraphQLData<Attribute>,
  "icon" | "name" | "note" | "operators" | "slug" | "valueType"
>;

/** A start or end row: what the index would hold of it, and its steps. */
export interface EventTimeRow {
  groupingSteps: GraphQLData<AttributeGroupingStep>[];
  node: AttributeNode;
}
