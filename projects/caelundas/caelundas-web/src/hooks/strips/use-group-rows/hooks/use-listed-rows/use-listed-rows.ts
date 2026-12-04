import { useMemo } from "react";

import { ZODIAC_DIMENSIONS } from "../../../../../components/calendar-events/event-query-menu/event-query-menu.constants";
import { TAG_FOLDER } from "../../../../../components/calendar-query/filter-tag-editor/filter-tag-editor.constants";

import type { TagItemRow } from "../../../../../components/calendar-query/calendar-group-strip/calendar-group-strip.types";
import type { UseListedRowsResult } from "./use-listed-rows.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds nestTagItems, isOfferedRow, dropListedRows.
 */
export function useListedRows(): UseListedRowsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Nests rows depth first under each parent, a Sign root's Element. */
    const nestTagItems = (rows: readonly TagItemRow[]): CascaderNode[] => {
      const roots: CascaderNode[] = [];
      // The last row seen at each depth, which the next one deeper joins.
      const parents: CascaderNode[] = [];

      // Element, Modality and Polarity, listed beside Zodiac, sit one step deeper: inside it, after its signs.
      let shift = 0;
      let zodiac = false;

      for (const row of rows) {
        if (row.depth === 1) {
          shift = zodiac && ZODIAC_DIMENSIONS.includes(row.node.label) ? 1 : 0;
          zodiac ||= row.node.label === "Zodiac";
        }

        const depth = row.depth + shift;
        const parent = parents[depth - 1];

        if (parent === undefined) {
          roots.push(row.node);
        } else {
          parent.children = [...(parent.children ?? []), row.node];
        }

        parents[depth] = row.node;
        parents.length = depth + 1;
      }

      return roots;
    };
    /** Whether a row can be ticked: any but a folder. */
    const isOfferedRow = (node: Readonly<CascaderNode>): boolean => {
      return TAG_FOLDER.safeParse(node.data).data?.folder !== true;
    };
    /** Drops a repeated tag and its rows when each is listed once. */
    const dropListedRows = (
      rows: readonly TagItemRow[],
      leaves: boolean,
    ): TagItemRow[] => {
      const kept: TagItemRow[] = [];
      const listed = new Set<string>();
      let skipBelow: number | undefined;

      for (const row of rows) {
        if (skipBelow !== undefined && row.depth > skipBelow) {
          continue;
        }

        skipBelow = !leaves && listed.has(row.id) ? row.depth : undefined;

        if (skipBelow === undefined) {
          listed.add(row.id);
          kept.push(row);
        }
      }

      return kept;
    };

    return { dropListedRows, isOfferedRow, nestTagItems };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
