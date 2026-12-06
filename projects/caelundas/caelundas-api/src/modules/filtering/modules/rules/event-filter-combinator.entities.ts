import { registerEnumType } from "@nestjs/graphql";

// 🧬 Entities

/**
 * How a group joins the conditions in it.
 */
export const EventFilterCombinator = {
  AND: "and",
  OR: "or",
} as const;

/**
 * One of the ways a group joins its conditions.
 */
export type EventFilterCombinator =
  (typeof EventFilterCombinator)[keyof typeof EventFilterCombinator];

registerEnumType(EventFilterCombinator, {
  description: "How a filter group joins the conditions and groups in it.",
  name: "EventFilterCombinator",
});
