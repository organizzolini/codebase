import type { LoadedGroup } from "../../../../../../../calendar-frame/events-api.types";
import type { UseGroupLevelsResult } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.types";
import type { UseLayoutOpenResult } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open.types";
import type { LayoutDatabaseTableProperties } from "../../layout-database-table";
import type { TableRowModel } from "../../layout-database-table.types";

// 🏷️ Types

/**
 * What the walk places: a group at a depth, or a row.
 */
export type Pending =
  | { depth: number; group: LoadedGroup }
  | { row: TableRowModel };

/**
 * What the table's levels read, and its open groups.
 */
export interface UseTableRowsData {
  /** What the levels of groups read. */
  levels: UseGroupLevelsResult;
  /** The open groups and where to change them. */
  open: Pick<UseLayoutOpenResult, "dispatch" | "state">;
}

/**
 * The ungrouped table's events, and what its groups' events are colored by.
 */
export type UseTableRowsOptions = Readonly<
  Pick<
    LayoutDatabaseTableProperties,
    "colorOf" | "events" | "firstPosition" | "grouping"
  >
>;

/**
 * The table's rows and its handlers.
 */
export interface UseTableRowsResult {
  /**
   * The icon of each grouping level's field, for a derived field.
   */
  levelIcons: readonly (string | undefined)[];
  /**
   * Loads another page of a list by its group's id.
   */
  more: (listId: string, shown: number) => void;
  rows: TableRowModel[];
  /**
   * Opens a closed group and closes an open one, by its id.
   */
  toggle: (id: string) => void;
}
