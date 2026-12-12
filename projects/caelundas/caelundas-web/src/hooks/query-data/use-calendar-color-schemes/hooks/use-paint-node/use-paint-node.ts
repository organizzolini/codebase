import { useCallback } from "react";

import { COLOR_PALETTE } from "../../../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.constants";
import { useCalendarColorDerive } from "../../../use-calendar-color-derive/use-calendar-color-derive";

import type {
  PaintContext,
  PaintStep,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";
import type { UsePaintNodeResult } from "./use-paint-node.types";

// 🧩 Hook

/**
 * Gives the painter of a tag and the tags beneath it.
 */
export function usePaintNode(): UsePaintNodeResult {
  // 🪝 Hooks
  const { deriveChildColor, readOklch } = useCalendarColorDerive();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Colors a tag, and the tags beneath it from its color, recording each.
   */
  const paintNode = useCallback(
    (context: PaintContext, first: PaintStep): void => {
      // A loop rather than recursion keeps the stack flat however deep the tags go; a tag's children are taken in order.
      const pending = [first];

      for (let step = pending.pop(); step !== undefined; step = pending.pop()) {
        const { node, parent } = step;
        let color: string | undefined;

        if (context.tops.has(node.id)) {
          color = String(
            COLOR_PALETTE[
              (context.offset + context.used) % COLOR_PALETTE.length
            ],
          );
          context.used += 1;
        } else if (parent !== undefined) {
          color = deriveChildColor(readOklch(parent), {
            depth: step.depth,
            index: step.index,
            siblingCount: step.siblings,
          });
        }

        if (color !== undefined) {
          context.colors.set(node.id, { color, depth: node.depth });
          context.legend.push({
            color,
            depth: step.depth,
            key: node.id,
            label: node.label,
          });
        }

        const children: PaintStep[] = [];

        for (const [index, child] of node.children.entries()) {
          children.push({
            depth: color === undefined ? 0 : step.depth + 1,
            index,
            node: child,
            parent: color,
            siblings: node.children.length,
          });
        }

        pending.push(...children.toReversed());
      }
    },
    [deriveChildColor, readOklch],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { paintNode };
}
