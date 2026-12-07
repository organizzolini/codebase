import { Field, Int, ObjectType } from "@nestjs/graphql";

// 🧬 Entities

/**
 * Where a page sits among the pages of a list.
 */
@ObjectType("EventPageInfo")
export class EventPageInfoEntity {
  @Field(() => Int, {
    description: "How many pages the whole list takes: at least one.",
  })
  count!: number;

  @Field(() => Int, {
    description: "The page's place, from 1, kept within the pages there are.",
  })
  number!: number;

  @Field(() => Int, {
    description: "How many top-level rows a page holds at most.",
  })
  size!: number;
}
