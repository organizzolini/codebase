import { registerEnumType } from "@nestjs/graphql";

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
