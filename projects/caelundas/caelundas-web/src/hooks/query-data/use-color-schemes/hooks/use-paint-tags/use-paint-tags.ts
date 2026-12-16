import { useCallback } from "react";

import { useTagTops } from "../use-tag-tops/use-tag-tops";
import { useTagTree } from "../use-tag-tree/use-tag-tree";

import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  LevelPainter,
  PaintContext,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { UseTagOptionResult } from "../../../../controls/use-tag-option/use-tag-option.types";
import type { UsePaintNodeResult } from "../use-paint-node/use-paint-node.types";
import type { UsePaintTagsResult } from "./use-paint-tags.types";

// 🧩 Hook

/**
 * Gives a level's tags palette colors, and those beneath them colors near each.
 */
export function usePaintTags(
  paintNode: UsePaintNodeResult["paintNode"],
): UsePaintTagsResult {
  // 🪝 Hooks
  const { pickTops } = useTagTops();
  const { buildTagTree } = useTagTree();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Gives a level's tags palette colors, and those beneath them near each.
   */
  const paintTags = useCallback(
    (
      level: EventGroupLevelInput,
      field: EventGroupField,
      paint: Readonly<{
        offset: number;
        readDepth: UseTagOptionResult["readDepth"];
      }>,
    ): LevelPainter => {
      const { offset, readDepth } = paint;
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
    },
    [buildTagTree, paintNode, pickTops],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { paintTags };
}
