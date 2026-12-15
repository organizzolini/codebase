import { Field, InputType } from "@nestjs/graphql";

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
}
