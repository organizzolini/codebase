import type { AttributeIndex, AttributeNode } from "../../attributes.types";
import type { GraphQLData } from "@codebase/interface";
import type { AttributeGroupingStep } from "@codebase/interface/attributes";

// 🏷️ Types

/** What the rows are made from. */
export interface AttributeRowsOptions {
  /** The events holding each value, by its id. */
  counts?: ReadonlyMap<string, number> | undefined;
  index: AttributeIndex;
}

/** A start or end row: what the index would hold of it, and its steps. */
export interface EventTimeRow {
  groupingSteps: GraphQLData<AttributeGroupingStep>[];
  node: AttributeNode;
}
