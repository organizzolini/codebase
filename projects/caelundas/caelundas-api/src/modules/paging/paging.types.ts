import type { CalendarEventEntity } from "../events/events.entities";
import type { GroupNode } from "../grouping/grouping.types";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** One page cut from a list of rows, with the counts of the whole list. */
export interface CutRows<Row> {
  /** How many pages the whole list takes: at least one. */
  count: number;
  limit: number;
  /** The page's place, kept within the pages there are. */
  page: number;
  /** The rows of the page. */
  rows: Row[];
  /** How many rows the whole list holds. */
  total: number;
}

/** One page of top-level rows, validated. */
export interface Page {
  /** Whether the events are counted though grouped. */
  flat?: boolean | null | undefined;
  /** How many top-level rows it holds at most. */
  limit: number;
  /** Its place among the pages, from 1. */
  page: number;
}

/** The rows of one page with the counts of the whole list. */
export interface PagedRows {
  /** How many pages the whole list takes: at least one. */
  count: number;
  /** The events of the page's rows, in the order they came in. */
  events: GraphQLData<CalendarEventEntity>[];
  /** The page's top-level groups with everything beneath them. */
  groups: GroupNode[];
  limit: number;
  /** The page's place, kept within the pages there are. */
  page: number;
  /** How many top-level rows the whole list holds. */
  total: number;
}
