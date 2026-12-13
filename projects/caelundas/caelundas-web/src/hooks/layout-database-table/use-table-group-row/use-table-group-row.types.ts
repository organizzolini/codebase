import type { TableRowModel } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { EventGroupNode } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * What coloring a group reads of it: its id, tag, and the groups beneath it, none while unread.
 */
export interface ColorableGroup {
  children: null | readonly ColorableGroup[];
  id: string;
  key: null | string;
}

/**
 * What table group row gives.
 */
export interface UseTableGroupRowResult {
  /**
   * Colors every group by its node id: a tag's own color.
   */
  createNodeColors: (
    roots: readonly ColorableGroup[],
    tagColors: ReadonlyMap<string, string>,
  ) => ReadonlyMap<string, string>;
  /**
   * The node colors of the top groups among rows, or none.
   */
  createRowColors: (
    rows: readonly TableRowModel[],
    tagColors: ReadonlyMap<string, string> | undefined,
  ) => ReadonlyMap<string, string> | undefined;
  /**
   * The height every group header has, as a CSS length.
   */
  getGroupHeight: () => string;
  /**
   * How far in from the left a group's button sits.
   */
  getGroupIndent: (depth: number) => string;
  /**
   * The pill tint of a group, as an event's name.
   */
  getGroupTint: (
    colors: ReadonlyMap<string, string> | undefined,
    node: EventGroupNode,
  ) => CSSProperties | undefined;
  /**
   * Where a group's header sticks, as a CSS length: below.
   */
  getGroupTop: (depth: number) => string;
}
