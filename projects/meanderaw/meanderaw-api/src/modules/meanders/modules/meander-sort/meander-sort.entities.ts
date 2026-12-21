import { Field, InputType, registerEnumType } from "@nestjs/graphql";

/** Which way a sort runs. */
export const SortDirection = {
  ASC: "ASC",
  DESC: "DESC",
} as const;

/** One direction of {@link SortDirection}. */
export type SortDirection = (typeof SortDirection)[keyof typeof SortDirection];

registerEnumType(SortDirection, {
  description: "The direction a sort runs.",
  name: "SortDirection",
});

/** What to sort meanders by, and which way. */
@InputType({ description: "A field to sort by and a direction." })
export class MeanderSortInput {
  @Field(() => SortDirection, {
    defaultValue: SortDirection.ASC,
    description: "Which way to sort.",
  })
  direction!: SortDirection;

  @Field(() => String, {
    description: "A shape field or a characteristic key.",
  })
  field!: string;
}
