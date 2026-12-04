import { useMemo } from "react";

import type {
  PaintContext,
  TagNode,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type { CalendarEventRecord } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseTagTreeResult } from "./use-tag-tree.types";
import type { FilterOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Arranges tags as a tree and finds the ones that take palette colors.
 */
export function useTagTree(): UseTagTreeResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const buildTagTree = (
      options: readonly FilterOption[],
      depths: readonly number[],
    ): TagNode[] => {
      const roots: TagNode[] = [];
      const stack: TagNode[] = [];

      for (const [index, option] of options.entries()) {
        const depth = Math.min(depths[index] ?? 0, stack.length);
        const { label, value: id } = option;
        const node = { children: [], depth, id, label };
        const parent = stack[depth - 1];

        if (parent === undefined) {
          roots.push(node);
        } else {
          parent.children.push(node);
        }

        stack.length = depth;
        stack.push(node);
      }

      return roots;
    };
    /**
     * The ids of the tags directly beneath a tag.
     */
    const findChildIds = (
      nodes: readonly TagNode[],
      id: string,
    ): Set<string> => {
      const ids = new Set<string>();

      for (const node of nodes) {
        for (const child of node.id === id ? node.children : []) {
          ids.add(child.id);
        }

        for (const found of findChildIds(node.children, id)) {
          ids.add(found);
        }
      }

      return ids;
    };
    /**
     * The tags a depth beneath the root holds.
     */
    const pickTopsAtDepth = (
      depth: number,
      tree: Readonly<{ depths: readonly number[]; field: EventGroupField }>,
    ): Set<string> => {
      const tops = new Set<string>();

      for (const [index, option] of tree.field.options.entries()) {
        if (tree.depths[index] === depth - 1) {
          tops.add(option.value);
        }
      }

      return tops;
    };
    const pickTops = (
      level: EventGroupLevel,
      tree: Readonly<{
        depths: readonly number[];
        field: EventGroupField;
        roots: readonly TagNode[];
      }>,
    ): Set<string> => {
      if (level.tags !== undefined && level.tags.length > 0) {
        return new Set(level.tags);
      }

      return level.parent === undefined
        ? pickTopsAtDepth(level.depth ?? 1, tree)
        : findChildIds(tree.roots, level.parent);
    };
    const findRootColor = (
      painted: readonly PaintContext["colors"][],
      event: CalendarEventRecord,
    ): null | string => {
      for (const colors of painted) {
        let best: undefined | { color: string; depth: number };

        for (const tag of event.tags) {
          const found = colors.get(tag.id);

          if (found !== undefined && found.depth > (best?.depth ?? -2)) {
            best = found;
          }
        }

        if (best !== undefined) {
          return best.color;
        }
      }

      return null;
    };

    return { buildTagTree, findRootColor, pickTops };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
