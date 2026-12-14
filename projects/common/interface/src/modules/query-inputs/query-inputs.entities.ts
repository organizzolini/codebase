import {
  Field,
  Float,
  InputType,
  Int,
  ObjectType,
  registerEnumType,
} from "@nestjs/graphql";

import {
  FILTER_MAXIMUM_DEPTH,
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_LEVELS,
  PAGE_MAXIMUM_SIZE,
  PATH_MAXIMUM_LENGTH,
  SELECTING_MAXIMUM_FIELDS,
  SELECTING_MAXIMUM_TAGS,
  SORTING_MAXIMUM_LEVELS,
} from "./query-inputs.constants";

// 🧬 Entities

/** Which way a sort level orders. */
export const SortDirection = {
  ASCENDING: "ascending",
  DESCENDING: "descending",
} as const;

/** One direction of {@link SortDirection}. */
export type SortDirection = (typeof SortDirection)[keyof typeof SortDirection];

registerEnumType(SortDirection, {
  description: "Which way a sort level orders.",
  name: "SortDirection",
});

// 📥 Inputs

/**
 * A range of a numeric field: start inclusive, end exclusive.
 */
@InputType("RangeInput")
export class RangeInput {
  @Field(() => Float, {
    description: "The end, exclusive; open when absent.",
    nullable: true,
  })
  end?: null | number;

  @Field(() => String, { description: "The field's slug." })
  field!: string;

  @Field(() => Float, {
    description: "The start, inclusive; open when absent.",
    nullable: true,
  })
  start?: null | number;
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

  @Field(() => String, {
    description: "A filter's slug, as group/filter.",
    nullable: true,
  })
  filter?: null | string;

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

  @Field(() => RangeInput, {
    description: "A range of a field.",
    nullable: true,
  })
  range?: null | RangeInput;
}

/**
 * The AND/OR/NOT tree a query filters by, at most
 * `FILTER_MAXIMUM_DEPTH` deep and `FILTER_MAXIMUM_NODES` nodes.
 */
@InputType("FilteringInput")
export class FilteringInput {
  @Field(() => FilterNodeInput, {
    description: `The root of the tree, at most ${FILTER_MAXIMUM_DEPTH} deep and ${FILTER_MAXIMUM_NODES} nodes.`,
  })
  root!: FilterNodeInput;
}

/**
 * The ordered group levels a query nests its results by.
 */
@InputType("GroupingInput")
export class GroupingInput {
  @Field(() => [String], {
    description: `Group slugs, outermost first; at most ${GROUPING_MAXIMUM_LEVELS}.`,
  })
  levels!: string[];
}

/**
 * A metric's value over a heading's items.
 */
@ObjectType("HeadingMetric")
export class HeadingMetric {
  @Field(() => String, { description: "The metric's slug." })
  slug!: string;

  @Field(() => Float, {
    description: "Null when the metric is undefined, as a division by zero.",
    nullable: true,
  })
  value?: null | number;
}

/**
 * One heading of a level: a filter, its name, its note and how many items it holds.
 */
@ObjectType("Heading")
export class Heading {
  @Field(() => Int, { description: "The heading's count of items." })
  count!: number;

  @Field(() => String, { description: "The filter's slug, as group/filter." })
  filter!: string;

  @Field(() => [HeadingMetric], {
    description: "The metrics asked for, over this heading's items.",
  })
  metrics: HeadingMetric[] = [];

  @Field(() => String)
  name!: string;

  @Field(() => String, { nullable: true })
  note?: null | string;
}

/**
 * Where a level page sits among the pages of a level.
 */
@ObjectType("LevelPageInfo")
export class LevelPageInfo {
  @Field(() => Int)
  page!: number;

  @Field(() => Int)
  size!: number;

  @Field(() => Int, { description: "How many headings the level holds." })
  total!: number;
}

/**
 * One page of a level's headings.
 */
@ObjectType("LevelPage")
export class LevelPage {
  @Field(() => [Heading])
  headings!: Heading[];

  @Field(() => LevelPageInfo)
  pageInfo!: LevelPageInfo;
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
 * The fields and tags a query returns for each item.
 */
@InputType("SelectingInput")
export class SelectingInput {
  @Field(() => [String], {
    description: `Field slugs to return; at most ${SELECTING_MAXIMUM_FIELDS}.`,
  })
  fields!: string[];

  @Field(() => [String], {
    description: `Tag slugs to return; at most ${SELECTING_MAXIMUM_TAGS}.`,
  })
  tags!: string[];
}

/**
 * One level of a sort: a slug and the direction it orders in.
 */
@InputType("SortLevelInput")
export class SortLevelInput {
  @Field(() => SortDirection, { description: "Which way to order." })
  direction!: SortDirection;

  @Field(() => String, { description: "The slug to order by." })
  slug!: string;
}

// 📤 Outputs

/**
 * The ordered levels a query sorts by.
 */
@InputType("SortingInput")
export class SortingInput {
  @Field(() => [SortLevelInput], {
    description: `Sort levels, most significant first; at most ${SORTING_MAXIMUM_LEVELS}.`,
  })
  levels!: SortLevelInput[];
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
    description: `Filter slugs of the opened heading, from the top down; at most ${PATH_MAXIMUM_LENGTH}, and no more than the grouping levels.`,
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
