import { Field, Float, Int, ObjectType } from "@nestjs/graphql";

import type { GraphQLData } from "@codebase/interface";

// 🧬 Entities

/** A metric's value over a heading's items. */
@ObjectType("HeadingMetric")
export class HeadingMetricEntity {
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
export class HeadingEntity {
  @Field(() => Int, { description: "The heading's count of items." })
  count!: number;

  @Field(() => String, { description: "The filter's slug, as group/filter." })
  filter!: string;

  @Field(() => [HeadingMetricEntity], {
    description: "The metrics asked for, over this heading's items.",
  })
  metrics!: HeadingMetricEntity[];

  @Field(() => String)
  name!: string;

  @Field(() => String, { nullable: true })
  note?: null | string;
}

/** Where a page sits among the pages of a level or of an opened heading. */
@ObjectType("LevelPageInfo")
export class LevelPageInfoEntity {
  @Field(() => Int)
  page!: number;

  @Field(() => Int)
  size!: number;

  @Field(() => Int, { description: "How many headings the level holds." })
  total!: number;
}

/** One page of a level's headings. */
@ObjectType("LevelPage")
export class LevelPageEntity {
  @Field(() => [HeadingEntity])
  headings!: HeadingEntity[];

  @Field(() => LevelPageInfoEntity)
  pageInfo!: GraphQLData<LevelPageInfoEntity>;
}
