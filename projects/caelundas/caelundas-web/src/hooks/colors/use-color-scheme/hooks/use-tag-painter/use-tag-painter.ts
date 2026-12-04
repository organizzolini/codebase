import { useMemo } from "react";

import { readDepth } from "../../../../../components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities";
import { useColorPalette } from "../use-color-palette/use-color-palette";
import { useNodePainter } from "../use-node-painter/use-node-painter";
import { useTagTree } from "../use-tag-tree/use-tag-tree";

import type {
  LevelPainter,
  PaintContext,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseTagPainterResult } from "./use-tag-painter.types";

// 🧩 Hook

/**
 * Colors the tags of a level, and a derived field by value.
 */
export function useTagPainter(): UseTagPainterResult {
  // 🪝 Hooks
  const { buildTagTree, pickTops } = useTagTree();
  const { paintNode } = useNodePainter();
  const { hashColor, listValues } = useColorPalette();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const paintTags = (
      level: EventGroupLevel,
      field: EventGroupField,
      offset: number,
    ): LevelPainter => {
      const depths: number[] = [];

      for (const option of field.options) {
        depths.push(readDepth(option));
      }

      const roots = buildTagTree(field.options, depths);
      const tops = pickTops(level, { depths, field, roots });

      const context: PaintContext = {
        colors: new Map(),
        legend: [],
        offset,
        tops,
        used: 0,
      };
      for (const [index, root] of roots.entries()) {
        paintNode(context, {
          depth: 0,
          index,
          node: root,
          parent: undefined,
          siblings: roots.length,
        });
      }

      return {
        colorOf: (event) => {
          let best: undefined | { color: string; depth: number };

          for (const tag of event.tags) {
            const found = context.colors.get(tag.id);

            if (found !== undefined && found.depth > (best?.depth ?? -1)) {
              best = found;
            }
          }

          return best?.color ?? null;
        },
        legend: context.legend,
        tops: context.used,
      };
    };
    const paintValues = (
      field: EventGroupField,
      index: number,
    ): LevelPainter => {
      const legend = listValues(field);

      return {
        colorOf: (event) => {
          const keys = event.groups[index] ?? [];

          for (const entry of legend) {
            if (keys.some(({ key }) => key === entry.key)) {
              return entry.color;
            }
          }

          // A value with no place in a legend, such as one year of many, gets a
          // color from its own text.
          const [first] = keys;

          return legend.length === 0 && first !== undefined
            ? hashColor(first.key)
            : null;
        },
        legend,
        tops: 0,
      };
    };

    return { paintTags, paintValues };
  }, [buildTagTree, pickTops, paintNode, listValues, hashColor]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
