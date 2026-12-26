import {
  Field,
  Float,
  Int,
  ObjectType,
  registerEnumType,
} from "@nestjs/graphql";

import { ConditionOperator } from "../query-inputs/query-inputs.entities";

import type { GraphQLData } from "../graphql-server/graphql-server.types";

// 🧬 Entities

/** A strip of the query bar that offers an attribute. */
export const QueryStrip = {
  FILTER: "filter",
  GROUP: "group",
  SELECT: "select",
  SORT: "sort",
} as const;

/** One strip of {@link QueryStrip}. */
export type QueryStrip = (typeof QueryStrip)[keyof typeof QueryStrip];

registerEnumType(QueryStrip, {
  description: "A strip of the query bar that offers an attribute.",
  name: "QueryStrip",
});

// 📤 Outputs

/** One thing a query can name, and what it may do with it. */
@ObjectType("CatalogAttribute")
export class CatalogAttribute {
  @Field(() => Boolean, { description: "Whether it has a set of options." })
  isDiscrete!: boolean;

  @Field(() => Boolean, { description: "Whether its values are numbers." })
  isNumeric!: boolean;

  @Field(() => String)
  name!: string;

  @Field(() => String)
  note!: string;

  @Field(() => [ConditionOperator], {
    description: "The operators a filter on it may use.",
  })
  operators!: ConditionOperator[];

  @Field(() => String)
  slug!: string;

  @Field(() => [QueryStrip], { description: "The strips that offer it." })
  strips!: QueryStrip[];
}

/** The most of each part a query may hold. */
@ObjectType("CatalogLimits")
export class CatalogLimits {
  @Field(() => Int, {
    description:
      "Nodes of a filter tree, its root one, each condition value one more (a BETWEEN's none).",
  })
  filterNodes!: number;

  @Field(() => Int, { description: "Filters narrowing a grouping." })
  groupingFilters!: number;

  @Field(() => Int, { description: "Levels in a grouping." })
  groupingLevels!: number;

  @Field(() => Int, { description: "Attributes a selection returns." })
  selectingAttributes!: number;

  @Field(() => Int, {
    description:
      "Attributes a sorting reaches once its roots are expanded; null when uncapped.",
    nullable: true,
  })
  sortingAttributes?: null | number | undefined;

  @Field(() => Int, { description: "Levels in a sorting." })
  sortingLevels!: number;
}

/** A metric's value over a heading's items. */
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

/** One heading of a level: a filter, its name, its note and how many items it holds. */
@ObjectType("Heading")
export class Heading {
  @Field(() => Int, { description: "The heading's count of items." })
  count!: number;

  @Field(() => String, { description: "The filter's slug, as group/filter." })
  filter!: string;

  @Field(() => [HeadingMetric], {
    description: "The metrics asked for, over this heading's items.",
  })
  metrics!: HeadingMetric[];

  @Field(() => String)
  name!: string;

  @Field(() => String, { nullable: true })
  note?: null | string;
}

/** Where a page sits among the pages of a level or of an opened heading. */
@ObjectType("LevelPageInfo")
export class LevelPageInfo {
  @Field(() => Int)
  page!: number;

  @Field(() => Int)
  size!: number;

  @Field(() => Int, { description: "How many headings the level holds." })
  total!: number;
}

/** One page of a level's headings. */
@ObjectType("LevelPage")
export class LevelPage {
  @Field(() => [Heading])
  headings!: Heading[];

  @Field(() => LevelPageInfo)
  pageInfo!: GraphQLData<LevelPageInfo>;
}
