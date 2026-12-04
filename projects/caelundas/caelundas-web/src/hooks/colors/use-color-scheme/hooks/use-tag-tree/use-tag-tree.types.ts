import type {
  PaintContext,
  TagNode,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type { CalendarEventRecord } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { FilterOption } from "@codebase/presentation";

// 🏷️ Types

/**
 * Arranges tags as a tree and finds the palette-colored ones.
 */
export interface UseTagTreeResult {
  /**
   * Arranges the tags of a root as a tree, from their depth-first order and depths.
   */
  buildTagTree: (
    options: readonly FilterOption[],
    depths: readonly number[],
  ) => TagNode[];
  /**
   * The color of the first root an event has a tag of, from its deepest tag there.
   */
  findRootColor: (
    painted: readonly PaintContext["colors"][],
    event: CalendarEventRecord,
  ) => null | string;
  /**
   * The tags a level gives a palette color: those it picks, else the children of its parent, else those at its depth.
   */
  pickTops: (
    level: EventGroupLevel,
    tree: Readonly<{
      depths: readonly number[];
      field: EventGroupField;
      roots: readonly TagNode[];
    }>,
  ) => Set<string>;
  // TODO: Declare what the hook returns.
}
