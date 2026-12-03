import { registerEnumType } from "@nestjs/graphql";

// 🧬 Entities

/**
 * A layout the calendar offers.
 */
export enum Layout {
  AGENDA = "agenda",
  DAY = "day",
  MONTH = "month",
  THREE_DAY = "three-day",
  TIMELINE = "timeline",
  WEEK = "week",
}

registerEnumType(Layout, {
  description: "A layout the calendar offers.",
  name: "Layout",
});
