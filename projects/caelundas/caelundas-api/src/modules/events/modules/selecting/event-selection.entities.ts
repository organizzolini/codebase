import { Field, ID, InputType } from "@nestjs/graphql";

// 📥 Inputs

/**
 * What of each event to return: the columns and tags wanted.
 */
@InputType("EventSelectionInput")
export class EventSelectionEntity {
  @Field(() => [String], {
    description:
      "The columns wanted, of name, start, end and duration; an event comes back without the name or duration left out, and always with its start and end. Every column when absent.",
    nullable: true,
  })
  columns?: null | string[];

  @Field(() => [ID], {
    description:
      "The tags wanted, each a tag id or tag:<root tag id>; an event keeps only the tags beneath them, and none when the list is empty. Tags whose isSelectable flag is off are left out. Every tag when absent.",
    nullable: true,
  })
  tags?: null | string[];
}
