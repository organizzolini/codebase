import type {
  CalendarEventGroup,
  CellGroupOrdering,
} from "../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { SubGroups } from "../../../components/querying/query-bar/components/query-data/components/data-groups/components/calendar-open-groups/calendar-open-groups.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * What open groups gives.
 */
export interface UseOpenGroupsResult {
  /**
   * A card's classes: a pill when closed; open, a row-wide box.
   */
  getCardClassName: (isOpen: boolean, nested: boolean) => string;
  /**
   * The tint of an open card in its group's color.
   */
  getCardStyle: (color: null | string) => CSSProperties;
  /**
   * The ids open to start with: the one asked.
   */
  getInitialOpen: (id: string | undefined) => Set<string>;
  /**
   * The groups nested in a group: the next level that splits.
   */
  getSubGroups: (
    group: CalendarEventGroup,
    options: Readonly<{
      colors: ReadonlyMap<string, string> | undefined;
      grouping: readonly EventGroupLevelInput[] | undefined;
      level: number;
      sort: CellGroupOrdering;
    }>,
  ) => SubGroups;
  /**
   * The open ids with one more opened, or closed again.
   */
  toggleOpen: (open: ReadonlySet<string>, id: string) => Set<string>;
}
