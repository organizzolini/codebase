import { Field, Float, Int, ObjectType } from "@nestjs/graphql";

import { ConditionOperator } from "../query-inputs/query-inputs.entities";

import type { GraphQLData } from "../graphql-server/graphql-server.types";

// 🧬 Entities

/** One thing a query can name, and what it may do with it. */
@ObjectType("CatalogAttribute")
export class CatalogAttribute {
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
}

/** The most of each part a query may hold. */
@ObjectType("CatalogLimits")
export class CatalogLimits {
  @Field(() => Int, {
    description:
      "Nodes of a filter tree, its root one, each condition value one more (a BETWEEN's none).",
  })
  filterNodes!: number;

  @Field(() => Int, { description: "Facets in a grouping." })
  groupingFacets!: number;

  @Field(() => Int, { description: "Attributes a selection returns." })
  selectingAttributes!: number;

  @Field(() => Int, {
    description:
      "Attributes a sorting reaches once its roots are expanded; null when uncapped.",
    nullable: true,
  })
  sortingAttributes?: null | number | undefined;

  @Field(() => Int, { description: "Facets in a sorting." })
  sortingFacets!: number;
}

/** Where a page sits among the pages of a facet or of an opened heading. */
@ObjectType("FacetPageInfo")
export class FacetPageInfo {
  @Field(() => Int)
  page!: number;

  @Field(() => Int)
  size!: number;

  @Field(() => Int, { description: "How many headings the facet holds." })
  total!: number;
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

/** A property of what a heading stands for. */
@ObjectType("HeadingProperty")
export class HeadingProperty {
  @Field(() => String, { description: "The property's slug." })
  slug!: string;

  @Field(() => [String], {
    description:
      "Its values as filters write them: two for a period, empty for none.",
  })
  values!: string[];
}

/** One heading of a facet: a filter, its name, its note and how many items it holds. */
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

  @Field(() => [HeadingProperty], {
    description:
      "The properties selected of what it stands for; null when it has none.",
    nullable: true,
  })
  properties?: HeadingProperty[] | null | undefined;
}

/** One page of a facet's headings. */
@ObjectType("FacetPage")
export class FacetPage {
  @Field(() => [Heading])
  headings!: Heading[];

  @Field(() => FacetPageInfo)
  pageInfo!: GraphQLData<FacetPageInfo>;
}
