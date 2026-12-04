import { useMemo } from "react";

import { useSplitLevel } from "../../../../../../cascader/use-split-level/use-split-level";

import type {
  EventQueryItem,
  EventQueryTag,
} from "../../../../../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type {
  UseTagSplitProperties,
  UseTagSplitResult,
} from "./use-tag-split.types";

// 🧩 Hook

/**
 * Splits a tag by what it can group.
 */
export function useTagSplit(
  properties: Readonly<UseTagSplitProperties>,
): UseTagSplitResult {
  // 🪝 Hooks
  const { toSplitLevel } = useSplitLevel();

  const { listLeafIds } = properties;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * A parent tag's split button: every leaf picked.
     */
    const splitTag = (
      tag: Readonly<EventQueryTag>,
      ticked: readonly string[],
      apply: (next: string[]) => void,
    ): EventQueryItem["split"] => {
      const leaves = listLeafIds(tag.field.values, tag.value?.path ?? "");

      if (leaves.length === 0) {
        return undefined;
      }

      const picked = leaves.filter((leaf) => ticked.includes(leaf)).length;
      const level = toSplitLevel(picked, leaves.length);

      return {
        level,
        onToggle: () => {
          apply(
            level === "all"
              ? ticked.filter((id) => !leaves.includes(id))
              : [...new Set([...ticked, ...leaves])],
          );
        },
        picked,
        total: leaves.length,
      };
    };
    /**
     * Whether a grouping takes the tag.
     */
    const isTagGroupable = (tag: Readonly<EventQueryTag>): boolean => {
      return tag.value === undefined
        ? tag.field.menus.isGroupable
        : tag.value.isGroupable !== false;
    };

    return { isTagGroupable, splitTag };
  }, [listLeafIds, toSplitLevel]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
