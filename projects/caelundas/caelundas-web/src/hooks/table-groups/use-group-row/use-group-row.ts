import { useMemo } from "react";

import {
  GROUP_ROW_HEIGHT_REM,
  GROUP_TINT_PERCENT,
  INDENT_REM,
} from "../../../components/calendar-display/calendar-table/calendar-table.constants";
import { getNameTint } from "../../../components/calendar-display/calendar-table/components/table-name-cell/table-name-cell.utilities";
import { useColorDerive } from "../../colors/use-color-derive/use-color-derive";

import type { TableRowModel } from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { ColorLegendEntry } from "../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type { EventGroupNode } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseGroupRowResult } from "./use-group-row.types";
import type { CSSProperties } from "react";

// 🧩 Hook

/**
 * Colors and sizes a group's row in the table: its tint, height, indent and top.
 */
export function useGroupRow(): UseGroupRowResult {
  // 🪝 Hooks
  const { deriveChildColor, readOklch } = useColorDerive();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const createGroupColors = (
      legend: readonly ColorLegendEntry[],
    ): ReadonlyMap<string, string> => {
      return new Map(legend.map((entry) => [entry.key, entry.color]));
    };
    const createNodeColors = (
      roots: readonly EventGroupNode[],
      tagColors: ReadonlyMap<string, string>,
    ): ReadonlyMap<string, string> => {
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
    };
    const createRowColors = (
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
    };
    const getGroupHeight = (): string => {
      return `${String(GROUP_ROW_HEIGHT_REM)}rem`;
    };
    const getGroupIndent = (depth: number): string => {
      return `${String(depth * INDENT_REM)}rem`;
    };
    const getGroupTint = (
      colors: ReadonlyMap<string, string> | undefined,
      node: EventGroupNode,
    ): CSSProperties | undefined => {
      return getNameTint(colors?.get(node.id) ?? null, GROUP_TINT_PERCENT);
    };
    const getGroupTop = (depth: number): string => {
      return `${String(depth * GROUP_ROW_HEIGHT_REM)}rem`;
    };

    return {
      createGroupColors,
      createNodeColors,
      createRowColors,
      getGroupHeight,
      getGroupIndent,
      getGroupTint,
      getGroupTop,
    };
  }, [deriveChildColor, readOklch]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
