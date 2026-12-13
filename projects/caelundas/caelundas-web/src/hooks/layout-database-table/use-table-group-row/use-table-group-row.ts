import { useCallback } from "react";

import { useNameTint } from "../../events/use-name-tint/use-name-tint";
import { GROUP_TINT_PERCENT } from "../../events/use-name-tint/use-name-tint.constants";
import { useCalendarColorDerive } from "../../query-data/use-calendar-color-derive/use-calendar-color-derive";

import { useGroupGeometry } from "./hooks/use-group-geometry/use-group-geometry";

import type { TableRowModel } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { EventGroupNode } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { UseTableGroupRowResult } from "./use-table-group-row.types";
import type { CSSProperties } from "react";

// 🧩 Hook

/**
 * Places each group row's color, name tint, header height, indent and sticky top.
 */
export function useTableGroupRow(): UseTableGroupRowResult {
  // 🪝 Hooks
  const { deriveChildColor, readOklch } = useCalendarColorDerive();
  const { getNameTint } = useNameTint();
  const { getGroupHeight, getGroupIndent, getGroupTop } = useGroupGeometry();

  // 🏗 Setup
  /**
   * Colors groups by node id: the legend's color, else a parent's shade.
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
   * Top row groups' node colors, or none when colors are off.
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
   * A group's pill tint, like an event name's; none if uncolored.
   */
  const getGroupTint = useCallback(
    (
      colors: ReadonlyMap<string, string> | undefined,
      node: EventGroupNode,
    ): CSSProperties | undefined =>
      getNameTint(colors?.get(node.id) ?? null, GROUP_TINT_PERCENT),
    [getNameTint],
  );

  // 💪 Handlers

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
