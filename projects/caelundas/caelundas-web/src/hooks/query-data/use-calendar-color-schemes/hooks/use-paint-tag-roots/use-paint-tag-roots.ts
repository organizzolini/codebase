import { useCallback } from "react";

import { TAG_FIELD_PREFIX } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { COLOR_PALETTE } from "../../../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.constants";
import { useTagTree } from "../use-tag-tree/use-tag-tree";

import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  ColorLegendEntry,
  LevelPainter,
  PaintContext,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { UseTagOptionResult } from "../../../../controls/use-tag-option/use-tag-option.types";
import type { UsePaintNodeResult } from "../use-paint-node/use-paint-node.types";
import type { UsePaintTagRootsResult } from "./use-paint-tag-roots.types";

// 🧩 Hook

/**
 * Gives each tag root a group level holds whole, such as Body, a palette color; its tags tint near it.
 */
export function usePaintTagRoots(
  paintNode: UsePaintNodeResult["paintNode"],
): UsePaintTagRootsResult {
  // 🪝 Hooks
  const { buildTagTree } = useTagTree();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The color of the first root an event has a tag of, from its deepest tag there.
   */
  const findRootColor = useCallback(
    (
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
    },
    [],
  );

  /**
   * The color at a position in the palette, which starts over after its last.
   */
  const pickColor = useCallback(
    (position: number): string =>
      String(COLOR_PALETTE[position % COLOR_PALETTE.length]),
    [],
  );

  /**
   * Gives each tag root a palette color, its tags near it; an event takes its first root's. Only the roots' level paints.
   */
  const paintTagRoots = useCallback(
    (
      fields: readonly EventGroupField[],
      level: EventGroupLevelInput,
      paint: Readonly<{
        offset: number;
        readDepth: UseTagOptionResult["readDepth"];
      }>,
    ): LevelPainter => {
      const legend: ColorLegendEntry[] = [];
      const painted: PaintContext["colors"][] = [];

      // Loops rather than mapping callbacks keep the call stacks shallow.
      for (const field of fields) {
        if (
          level.depth === undefined &&
          field.id.startsWith(TAG_FIELD_PREFIX)
        ) {
          const color = pickColor(paint.offset + painted.length);
          const rootId = field.id.slice(TAG_FIELD_PREFIX.length);
          const depths: number[] = [];

          for (const option of field.options) {
            depths.push(paint.readDepth(option));
          }

          const tree = buildTagTree(field.options, depths);
          const context: PaintContext = {
            colors: new Map([[rootId, { color, depth: -1 }]]),
            legend,
            offset: paint.offset,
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
    },
    [buildTagTree, findRootColor, paintNode, pickColor],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { paintNode, paintTagRoots };
}
