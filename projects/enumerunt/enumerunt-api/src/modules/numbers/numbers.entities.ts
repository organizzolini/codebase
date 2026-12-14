import { Field, Float, Int, ObjectType } from "@nestjs/graphql";

import { LevelPageInfo } from "@codebase/interface";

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

/** One page of the numbers an opened heading holds. */
@ObjectType("NumbersPage")
export class NumbersPageEntity {
  @Field(() => [NumberRowEntity])
  numbers!: NumberRowEntity[];

  @Field(() => LevelPageInfo)
  pageInfo!: GraphQLData<LevelPageInfo>;
}
