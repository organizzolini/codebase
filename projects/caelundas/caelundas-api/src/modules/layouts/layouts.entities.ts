import { Field, Float, ObjectType } from "@nestjs/graphql";

// 🧬 Entities

/**
 * What a layout draws beyond its days, which the date filter sets.
 */
@ObjectType("LayoutGrid")
export class LayoutGridEntity {
  @Field(() => Float, {
    description:
      "How long one column of the timeline's axis lasts at its scale, in minutes: 15 for a day, a day for a week or a month, a week for a quarter, an average month for a year. Null for a layout other than the timeline.",
    nullable: true,
  })
  columnMinutes!: null | number;
}
