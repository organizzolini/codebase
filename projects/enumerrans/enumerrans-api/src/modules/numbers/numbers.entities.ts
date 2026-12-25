import { Field, Float, Int, ObjectType } from "@nestjs/graphql";

import { LevelPage, LevelPageInfo } from "@codebase/interface";

import type { GraphQLData } from "@codebase/interface";

// 🧬 Entities

/** One field's value for one number. */
@ObjectType("NumberField")
export class NumberFieldEntity {
  @Field(() => String, { description: "The field's slug." })
  slug!: string;

  @Field(() => Float, {
    description: "Null when the number has none.",
    nullable: true,
  })
  value?: null | number;
}

/** A number with the fields and tags a query selected. */
@ObjectType("NumberRow")
export class NumberRowEntity {
  @Field(() => [NumberFieldEntity])
  fields!: NumberFieldEntity[];

  @Field(() => [String], { description: "The slugs of the tags it carries." })
  tags!: string[];

  @Field(() => Int)
  value!: number;
}

/** One page of a query's headings, or of its numbers once they are reached. */
@ObjectType("NumbersPage")
export class NumbersPageEntity {
  @Field(() => LevelPage, {
    description:
      "The page's headings; null once the path is as deep as the grouping.",
    nullable: true,
  })
  groups?: GraphQLData<LevelPage> | null;

  @Field(() => [NumberRowEntity], {
    description:
      "The page's numbers; null until the path is as deep as the grouping.",
    nullable: true,
  })
  numbers?: null | NumberRowEntity[];

  @Field(() => LevelPageInfo, {
    description:
      "The page's place and size, and how many numbers the path holds.",
  })
  pageInfo!: GraphQLData<LevelPageInfo>;
}
