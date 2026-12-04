import { useMemo } from "react";

import { useColorDerive } from "../../../use-color-derive/use-color-derive";
import { useColorPalette } from "../use-color-palette/use-color-palette";

import type {
  PaintContext,
  PaintStep,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type { UseNodePainterResult } from "./use-node-painter.types";

// 🧩 Hook

/**
 * Colors a tag and the tags beneath it.
 */
export function useNodePainter(): UseNodePainterResult {
  // 🪝 Hooks
  const { pickColor } = useColorPalette();

  const { deriveChildColor, readOklch } = useColorDerive();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const paintNode = (context: PaintContext, step: PaintStep): void => {
      const { node, parent } = step;
      let color: string | undefined;

      if (context.tops.has(node.id)) {
        color = pickColor(context.offset + context.used);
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

      for (const [index, child] of node.children.entries()) {
        paintNode(context, {
          depth: color === undefined ? 0 : step.depth + 1,
          index,
          node: child,
          parent: color,
          siblings: node.children.length,
        });
      }
    };

    return { paintNode };
  }, [deriveChildColor, pickColor, readOklch]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
