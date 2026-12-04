import { useMemo } from "react";

import { TAG_FIELD_PREFIX } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";
import { readDepth } from "../../../../../components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities";
import { useColorPalette } from "../use-color-palette/use-color-palette";
import { useNodePainter } from "../use-node-painter/use-node-painter";
import { useTagTree } from "../use-tag-tree/use-tag-tree";

import type {
  ColorLegendEntry,
  LevelPainter,
  PaintContext,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseRootPainterResult } from "./use-root-painter.types";

// 🧩 Hook

/**
 * Gives each tag root a palette color.
 */
export function useRootPainter(): UseRootPainterResult {
  // 🪝 Hooks
  const { pickColor } = useColorPalette();
  const { buildTagTree, findRootColor } = useTagTree();
  const { paintNode } = useNodePainter();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const paintRoots = (
      fields: readonly EventGroupField[],
      offset: number,
      level: EventGroupLevel,
    ): LevelPainter => {
      const legend: ColorLegendEntry[] = [];
      const painted: PaintContext["colors"][] = [];

      // Loops rather than mapping callbacks keep the call stacks shallow.
      for (const field of fields) {
        if (
          level.depth === undefined &&
          field.id.startsWith(TAG_FIELD_PREFIX)
        ) {
          const color = pickColor(offset + painted.length);
          const rootId = field.id.slice(TAG_FIELD_PREFIX.length);
          const depths: number[] = [];

          for (const option of field.options) {
            depths.push(readDepth(option));
          }

          const tree = buildTagTree(field.options, depths);
          const context: PaintContext = {
            colors: new Map([[rootId, { color, depth: -1 }]]),
            legend,
            offset,
            tops: new Set(),
            used: 0,
          };

          legend.push({ color, depth: 0, key: rootId, label: field.label });

          for (const [index, node] of tree.entries()) {
            paintNode(context, {
              depth: 1,
              index,
              node,
              parent: color,
              siblings: tree.length,
            });
          }

          painted.push(context.colors);
        }
      }

      return {
        colorOf: (event) => findRootColor(painted, event),
        legend,
        tops: painted.length,
      };
    };

    return { paintRoots };
  }, [pickColor, buildTagTree, findRootColor, paintNode]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
