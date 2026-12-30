import { Field, InputType, Int, registerEnumType } from "@nestjs/graphql";

import {
  CONDITION_MAXIMUM_LENGTH,
  CONDITION_OPERATORS,
  FILTER_MAXIMUM_DEPTH,
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_FACETS,
  PAGE_MAXIMUM_SIZE,
  PATH_MAXIMUM_LENGTH,
  SELECTING_MAXIMUM_ATTRIBUTES,
  SORTING_MAXIMUM_FACETS,
} from "./query-inputs.constants";

// 🧬 Entities

/** Which way a sort facet orders. */
export const SortOrder = {
  ASCENDING: "ascending",
  DESCENDING: "descending",
} as const;

/** One order of {@link SortOrder}. */
export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder];

registerEnumType(SortOrder, {
  description: "Which way a sort facet orders.",
  name: "SortOrder",
});

/** How a filter condition compares its field with its values. */
export const ConditionOperator = CONDITION_OPERATORS;

/** One operator of {@link ConditionOperator}. */
export type ConditionOperator =
  (typeof ConditionOperator)[keyof typeof ConditionOperator];

registerEnumType(ConditionOperator, {
  description: "How a filter condition compares its field with its values.",
  name: "ConditionOperator",
});

// 📥 Inputs

/**
 * One comparison of a field with values, any of which may match.
 */
@InputType("FilterConditionInput")
export class FilterConditionInput {
  @Field(() => String, { description: "The field's slug." })
  field!: string;

  @Field(() => ConditionOperator, { description: "How to compare." })
  operator!: ConditionOperator;

  @Field(() => [String], {
    description: `Each at most ${CONDITION_MAXIMUM_LENGTH} characters. BETWEEN includes both ends, either empty when open. IS takes text or option slugs. ANY takes exceptions, possibly none.`,
  })
  values!: string[];
}

/**
 * One node of a filter tree: exactly one of its keys is set.
 */
@InputType("FilterNodeInput")
export class FilterNodeInput {
  @Field(() => [FilterNodeInput], {
    description: "Every child must hold.",
    nullable: true,
  })
  and?: FilterNodeInput[] | null;

  @Field(() => FilterConditionInput, {
    description: "A comparison of a field.",
    nullable: true,
  })
  condition?: FilterConditionInput | null;

  @Field(() => FilterNodeInput, {
    description: "The child must not hold.",
    nullable: true,
  })
  not?: FilterNodeInput | null;

  @Field(() => [FilterNodeInput], {
    description: "At least one child must hold.",
    nullable: true,
  })
  or?: FilterNodeInput[] | null;
}

/**
 * The AND/OR/NOT tree a query filters by, at most
 * `FILTER_MAXIMUM_DEPTH` deep and `FILTER_MAXIMUM_NODES` nodes and values.
 */
@InputType("FilteringInput")
export class FilteringInput {
  @Field(() => FilterNodeInput, {
    description: `The root of the tree, at most ${FILTER_MAXIMUM_DEPTH} deep and ${FILTER_MAXIMUM_NODES} nodes, each condition value one more (a BETWEEN's none).`,
  })
  root!: FilterNodeInput;
}

/**
 * The ordered group facets a query nests its results by.
 */
@InputType("GroupingInput")
export class GroupingInput {
  @Field(() => [String], {
    description: `Group slugs, outermost first; at most ${GROUPING_MAXIMUM_FACETS}.`,
  })
  facets!: string[];
}

/**
 * The page a query asks for: its place from 1 and how many rows it holds.
 */
@InputType("PaginationInput")
export class PaginationInput {
  @Field(() => Int, { description: "The page's place, from 1." })
  page!: number;

  @Field(() => Int, {
    description: `Rows per page, from 1 to ${PAGE_MAXIMUM_SIZE}.`,
  })
  size!: number;
}

/**
 * The attributes a query returns for each item.
 */
@InputType("SelectingInput")
export class SelectingInput {
  @Field(() => [String], {
    description: `Attribute slugs to return; at most ${SELECTING_MAXIMUM_ATTRIBUTES}.`,
  })
  attributes!: string[];
}

/**
 * One facet of a sort: the slug it orders by, and which way.
 */
@InputType("SortingFacetInput")
export class SortingFacetInput {
  @Field(() => String, { description: "The slug to order by." })
  field!: string;

  @Field(() => SortOrder, { description: "Which way to order." })
  order!: SortOrder;
}

// 📤 Outputs

/**
 * The ordered facets a query sorts by.
 */
@InputType("SortingInput")
export class SortingInput {
  @Field(() => [SortingFacetInput], {
    description: `Sort facets, most significant first; at most ${SORTING_MAXIMUM_FACETS}.`,
  })
  facets!: SortingFacetInput[];
}

/**
 * The preset view a query names, by its slug.
 */
@InputType("ViewingInput")
export class ViewingInput {
  @Field(() => String, { description: "The view's slug." })
  view!: string;
}

/**
 * The standard query an API answers, one input per query-bar strip.
 */
@InputType("QueryInput")
export class QueryInput {
  @Field(() => FilteringInput, { nullable: true })
  filtering?: FilteringInput | null;

  @Field(() => GroupingInput, { nullable: true })
  grouping?: GroupingInput | null;

  @Field(() => PaginationInput)
  pagination!: PaginationInput;

  @Field(() => [String], {
    description: `Filter slugs of the opened heading, from the top down; at most ${PATH_MAXIMUM_LENGTH}, and no more than the grouping facets.`,
    nullable: true,
  })
  path?: null | string[];

  @Field(() => SelectingInput, { nullable: true })
  selecting?: null | SelectingInput;

  @Field(() => SortingInput, { nullable: true })
  sorting?: null | SortingInput;

  @Field(() => ViewingInput, { nullable: true })
  viewing?: null | ViewingInput;
}
