import { useCallback } from "react";

import {
  GROUP_ROW_HEIGHT_REM,
  INDENT_REM,
} from "../../../components/layouts/layout-database-table/layout-database-table.constants";
import { useNameTint } from "../../events/use-name-tint/use-name-tint";
import { GROUP_TINT_PERCENT } from "../../events/use-name-tint/use-name-tint.constants";
import { useCalendarColorDerive } from "../../query-data/use-calendar-color-derive/use-calendar-color-derive";

import type { TableRowModel } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { EventGroupNode } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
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
  const createNodeColors = useCallback(
    (
      roots: readonly EventGroupNode[],
      tagColors: ReadonlyMap<string, string>,
    ): ReadonlyMap<string, string> => {
      const colors = new Map<string, string>();
      // Depth first without recursion, so the stack stays flat.
      const pending = [
        { depth: 1, nodes: roots, parent: undefined as string | undefined },
      ];

      for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
        const { depth, nodes, parent } = item;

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

          pending.push({
            depth: depth + 1,
            nodes: node.children,
            parent: color,
          });
        }
      }

      return colors;
    },
    [deriveChildColor, readOklch],
  );

  /**
   * The node colors of the top groups among rows, or none when colors are off.
   */
  const createRowColors = useCallback(
    (
      rows: readonly TableRowModel[],
      tagColors: ReadonlyMap<string, string> | undefined,
    ): ReadonlyMap<string, string> | undefined => {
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
    },
    [createNodeColors],
  );

  /**
   * The pill tint of a group, as an event's name is tinted; none when uncolored.
   */
  const getGroupTint = useCallback(
    (
      colors: ReadonlyMap<string, string> | undefined,
      node: EventGroupNode,
    ): CSSProperties | undefined =>
      getNameTint(colors?.get(node.id) ?? null, GROUP_TINT_PERCENT),
    [getNameTint],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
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
