import { Field, Float, ObjectType, registerEnumType } from "@nestjs/graphql";

// 🧬 Entities

/** A layout the calendar offers. */
export const Layout = {
  DAY: "day",
  MONTH: "month",
  TIMELINE: "timeline",
  WEEK: "week",
} as const;

/** One layout of {@link Layout}. */
export type Layout = (typeof Layout)[keyof typeof Layout];

registerEnumType(Layout, {
  description: "A layout the calendar offers.",
  name: "Layout",
});

/** The span the timeline shows at once, finest to coarsest. */
export const TimelineScale = {
  DAY: "day",
  MONTH: "month",
  WEEK: "week",
  YEAR: "year",
} as const;

/** One scale of {@link TimelineScale}. */
export type TimelineScale = (typeof TimelineScale)[keyof typeof TimelineScale];

registerEnumType(TimelineScale, {
  description:
    "The span the timeline shows at once: a day in fifteen-minute columns, a week or a month in days, a year in months.",
  name: "TimelineScale",
});

/**
 * What a layout draws beyond its days, which the date filter sets.
 */
@ObjectType("LayoutGrid")
export class LayoutGridEntity {
  @Field(() => Float, {
    description:
      "How long one column of the timeline's axis lasts at its scale, in minutes: 15 for a day, a day for a week or a month, an average month for a year. Null for a layout other than the timeline.",
    nullable: true,
  })
  columnMinutes!: null | number;
}
