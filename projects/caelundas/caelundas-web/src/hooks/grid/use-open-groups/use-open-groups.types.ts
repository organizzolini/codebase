import type { SubGroups } from "../../../components/calendar-display/events-calendar/components/calendar-group-chip/components/calendar-open-groups/calendar-open-groups.types";
import type {
  CalendarEventGroup,
  CalendarGroupSort,
} from "../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type { EventGrouping } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * Styles and nests the cards of open groups.
 */
export interface UseOpenGroupsResult {
  /**
   * A card's classes: a pill when closed; open, a row-wide box, or inline inside another card.
   */
  getCardClassName: (isOpen: boolean, nested: boolean) => string;
  /**
   * The tint of an open card in its group's color, and the one neutral outline every card shares.
   */
  getCardStyle: (color: null | string) => CSSProperties;
  /**
   * The ids open to start with: the one asked for, or none.
   */
  getInitialOpen: (id: string | undefined) => Set<string>;
  /**
   * The groups nested in a group: the next level that splits its events by a key; none for the default grouping.
   */
  getSubGroups: (
    group: CalendarEventGroup,
    options: Readonly<{
      colors: ReadonlyMap<string, string> | undefined;
      grouping: EventGrouping | undefined;
      level: number;
      sort: CalendarGroupSort;
    }>,
  ) => SubGroups;
  /**
   * The open ids with one more opened, or closed again if it was open.
   */
  toggleOpen: (open: ReadonlySet<string>, id: string) => Set<string>;
  // TODO: Declare what the hook returns.
}
