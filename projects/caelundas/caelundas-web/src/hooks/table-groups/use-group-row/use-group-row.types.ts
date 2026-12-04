import type { TableRowModel } from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { ColorLegendEntry } from "../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type { EventGroupNode } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * Colors and sizes a group's row in the table: its tint, height, indent and top.
 */
export interface UseGroupRowResult {
  /**
   * The colors of a legend by tag key, so a group finds its own.
   */
  createGroupColors: (
    legend: readonly ColorLegendEntry[],
  ) => ReadonlyMap<string, string>;
  /**
   * Colors every group by its node id: a tag's own color from the legend, else a shade near its parent group's.
   */
  createNodeColors: (
    roots: readonly EventGroupNode[],
    tagColors: ReadonlyMap<string, string>,
  ) => ReadonlyMap<string, string>;
  /**
   * The node colors of the top groups among rows, or none when colors are off.
   */
  createRowColors: (
    rows: readonly TableRowModel[],
    tagColors: ReadonlyMap<string, string> | undefined,
  ) => ReadonlyMap<string, string> | undefined;
  /**
   * The height every group header has, as a CSS length, so the offsets of the nested ones are exact.
   */
  getGroupHeight: () => string;
  /**
   * How far in from the left a group's button sits, as a CSS length.
   */
  getGroupIndent: (depth: number) => string;
  /**
   * The pill tint of a group, as an event's name is tinted; none when uncolored.
   */
  getGroupTint: (
    colors: ReadonlyMap<string, string> | undefined,
    node: EventGroupNode,
  ) => CSSProperties | undefined;
  /**
   * Where a group's header sticks, as a CSS length: below the headers it is nested in.
   */
  getGroupTop: (depth: number) => string;
  // TODO: Declare what the hook returns.
}
