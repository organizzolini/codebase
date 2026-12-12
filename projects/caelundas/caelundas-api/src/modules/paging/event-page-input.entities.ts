import { Field, InputType, Int } from "@nestjs/graphql";

import { NumberedPageInput } from "@codebase/interface";

// 📥 Inputs

/**
 * The page of top-level rows a query asks for.
 */
@InputType("EventPageInput", {
  description:
    "The page of top-level rows wanted: groups when grouped, events otherwise. A page holds 1 to 1000 rows, 100 when no limit is given, and one past the last page is read as the last.",
})
export class EventPageInputEntity extends NumberedPageInput {
  @Field(() => Boolean, {
    description:
      "Pages the events themselves even when grouped: each page holds consecutive events in the sort's order, answers no group tree, and each event keeps its group keys.",
    nullable: true,
  })
  flat?: boolean;

  @Field(() => Int, {
    deprecationReason: "Send page.",
    description: "The page's place among the pages, from 1.",
    nullable: true,
  })
  number?: null | number;

  @Field(() => Int, {
    deprecationReason: "Send limit.",
    description: "How many top-level rows a page holds.",
    nullable: true,
  })
  size?: null | number;
}
