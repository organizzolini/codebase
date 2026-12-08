import type { GraphQLData } from "../../caelundas-api.types";
import type { CalendarEventEntity } from "../events/events.entities";
import type { GroupNode } from "../grouping/grouping.types";

// 🏷️ Types

/** One page of top-level rows, validated. */
export interface Page {
  /** Whether the events are counted though grouped. */
  flat?: boolean | null | undefined;
  /** Its place among the pages, from 1. */
  number: number;
  /** How many top-level rows it holds at most. */
  size: number;
}

/** The rows of one page with the counts of the whole list. */
export interface PagedRows {
  /** How many pages the whole list takes: at least one. */
  count: number;
  /** The events of the page's rows, in the order they came in. */
  events: GraphQLData<CalendarEventEntity>[];
  /** The page's top-level groups with everything beneath them. */
  groups: GroupNode[];
  /** The page's place, kept within the pages there are. */
  number: number;
  size: number;
  /** How many top-level rows the whole list holds. */
  total: number;
}
