import { Field, InputType, Int } from "@nestjs/graphql";

// 📥 Inputs

/**
 * The page of top-level rows a query asks for.
 */
@InputType("EventPageInput")
export class EventPageInputEntity {
  @Field(() => Boolean, {
    description:
      "Pages the events themselves even when grouped: each page holds consecutive events in the sort's order, answers no group tree, and each event keeps its group keys.",
    nullable: true,
  })
  flat?: boolean;

  @Field(() => Int, {
    description:
      "The page's place among the pages, from 1; one past the last is read as the last.",
  })
  number!: number;

  @Field(() => Int, {
    description:
      "How many top-level rows a page holds, 1 to 1000: groups when grouped, events otherwise.",
  })
  size!: number;
}
