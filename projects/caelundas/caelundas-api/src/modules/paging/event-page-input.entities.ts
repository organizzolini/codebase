import { Field, InputType, Int } from "@nestjs/graphql";

// 📥 Inputs

/**
 * The page of top-level rows a query asks for.
 */
@InputType("EventPageInput")
export class EventPageInputEntity {
  @Field(() => Boolean, {
    description:
      "Counts the events even when they are grouped, so a page holds consecutive events in the sort's order and answers no groups; the groups keys stay on each event.",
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
