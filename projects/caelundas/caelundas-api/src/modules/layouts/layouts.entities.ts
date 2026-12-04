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

/**
 * Deprecated: a half-open span of time, `start` included and `end` not.
 */
@ObjectType("Period")
export class PeriodEntity {
  @Field(() => Date, {
    description: "The moment the period stops at, which it does not include.",
  })
  end!: Date | string;

  @Field(() => Date, { description: "The first moment the period includes." })
  start!: Date | string;
}

/**
 * Deprecated: the days a layout shows around a day, and the period to read.
 */
@ObjectType("Windows")
export class WindowsEntity {
  @Field(() => Float, {
    description:
      "How long one column of the timeline's axis lasts at its scale, in minutes. Null for a layout other than the timeline.",
    nullable: true,
  })
  columnMinutes!: null | number;

  @Field(() => PeriodEntity, {
    description:
      "The visible days and a day either side, so every event the observer's zone shows is held.",
  })
  read!: PeriodEntity;

  @Field(() => PeriodEntity, {
    description:
      "The days the layout shows, from UTC midnight to UTC midnight.",
  })
  visible!: PeriodEntity;
}
