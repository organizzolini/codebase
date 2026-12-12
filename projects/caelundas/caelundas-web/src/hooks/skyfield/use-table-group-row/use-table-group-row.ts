import {
  GROUP_ROW_HEIGHT_REM,
  GROUP_TINT_PERCENT,
  INDENT_REM,
} from "../../../components/layouts/layout-database-table/layout-database-table.constants";
import { useCalendarColorDerive } from "../../calendar/use-calendar-color-derive/use-calendar-color-derive";
import { useNameTint } from "../../params/use-name-tint/use-name-tint";

import type { TableRowModel } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { EventGroupNode } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { ColorLegendEntry } from "../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";
import type { UseTableGroupRowResult } from "./use-table-group-row.types";
import type { CSSProperties } from "react";

// 🧩 Hook

/**
 * Gives the table group row functions.
 */
export function useTableGroupRow(): UseTableGroupRowResult {
  // 🪝 Hooks
  const { deriveChildColor, readOklch } = useCalendarColorDerive();
  const { getNameTint } = useNameTint();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Colors every group by its node id: a tag's own color from the legend, else a shade near its parent group's.
   */
  function createNodeColors(
    roots: readonly EventGroupNode[],
    tagColors: ReadonlyMap<string, string>,
  ): ReadonlyMap<string, string> {
    const colors = new Map<string, string>();

    const paint = (
      nodes: readonly EventGroupNode[],
      parent: string | undefined,
      depth: number,
    ): void => {
      for (const [index, node] of nodes.entries()) {
        const own = node.key === null ? undefined : tagColors.get(node.key);
        const color =
          own ??
          (parent === undefined
            ? undefined
            : deriveChildColor(readOklch(parent), {
                depth,
                index,
                siblingCount: nodes.length,
              }));

        if (color !== undefined) {
          colors.set(node.id, color);
        }

        paint(node.children, color, depth + 1);
      }
    };

    paint(roots, undefined, 1);

    return colors;
  }

  /**
   * The node colors of the top groups among rows, or none when colors are off.
   */
  function createRowColors(
    rows: readonly TableRowModel[],
    tagColors: ReadonlyMap<string, string> | undefined,
  ): ReadonlyMap<string, string> | undefined {
    if (tagColors === undefined) {
      return undefined;
    }

    const roots: EventGroupNode[] = [];

    for (const row of rows) {
      if (row.kind === "group" && row.depth === 0) {
        roots.push(row.node);
      }
    }

    return createNodeColors(roots, tagColors);
  }

  /**
   * The pill tint of a group, as an event's name is tinted; none when uncolored.
   */
  function getGroupTint(
    colors: ReadonlyMap<string, string> | undefined,
    node: EventGroupNode,
  ): CSSProperties | undefined {
    return getNameTint(colors?.get(node.id) ?? null, GROUP_TINT_PERCENT);
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    createGroupColors,
    createNodeColors,
    createRowColors,
    getGroupHeight,
    getGroupIndent,
    getGroupTint,
    getGroupTop,
  };
}

// 🔏 Private Functions

/**
 * The colors of a legend by tag key, so a group finds its own.
 */
function createGroupColors(
  legend: readonly ColorLegendEntry[],
): ReadonlyMap<string, string> {
  return new Map(legend.map((entry) => [entry.key, entry.color]));
}

/**
 * The height every group header has, as a CSS length, so the offsets of the nested ones are exact.
 */
function getGroupHeight(): string {
  return `${String(GROUP_ROW_HEIGHT_REM)}rem`;
}

/**
 * How far in from the left a group's button sits, as a CSS length.
 */
function getGroupIndent(depth: number): string {
  return `${String(depth * INDENT_REM)}rem`;
}

/**
 * Where a group's header sticks, as a CSS length: below the headers it is nested in.
 */
function getGroupTop(depth: number): string {
  return `${String(depth * GROUP_ROW_HEIGHT_REM)}rem`;
}
