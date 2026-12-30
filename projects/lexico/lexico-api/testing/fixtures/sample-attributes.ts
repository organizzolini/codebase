import { ConditionOperator } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";

import type { QueryAttribute } from "../../src/modules/queries/queries.types";

/** One made-up row, allowing nothing beside its facts. */
const rowOf = (
  slug: string,
  parent?: string,
  facts: Partial<QueryAttribute> = {},
): QueryAttribute => ({
  isFilterable: false,
  isGroupable: false,
  isSelectable: false,
  isSortable: false,
  operators: [],
  parents: parent === undefined ? [] : [{ order: 1, slug: parent }],
  slug,
  valueType: null,
  ...facts,
});

/** Dishes: nothing here is a dictionary's. */
export const SAMPLE_ATTRIBUTES: readonly QueryAttribute[] = [
  rowOf("dish"),
  rowOf("cuisine", "dish", {
    isFilterable: true,
    isGroupable: true,
    isSelectable: true,
    operators: [ConditionOperator.IS, ConditionOperator.ANY],
  }),
  rowOf("rating", "dish", { isSelectable: true, isSortable: true }),
  rowOf("price", "dish", {
    isFilterable: true,
    operators: [
      ConditionOperator.IS,
      ConditionOperator.ANY,
      ConditionOperator.BETWEEN,
    ],
    valueType: AttributeValueType.NUMBER,
  }),
  // Groups by values too many to list as rows.
  rowOf("batch", "dish", {
    isFilterable: true,
    isGroupable: true,
    operators: [
      ConditionOperator.IS,
      ConditionOperator.ANY,
      ConditionOperator.BETWEEN,
    ],
  }),
  rowOf("title", "dish", {
    isFilterable: true,
    operators: [ConditionOperator.CONTAINS],
  }),
  rowOf("italian", "cuisine", { isFilterable: true }),
];
