import { useMemo } from "react";

import { TAG_ALSO_UNDER } from "../../../../../components/calendar-query/filter-tag-editor/filter-tag-editor.constants";

import type { TagCheckState } from "../../../../../components/calendar-query/filter-tag-editor/event-filter-tag-tree.types";
import type {
  UseTagTreeStatesDependencies,
  UseTagTreeStatesResult,
} from "./use-tag-tree-states.types";
import type { FilterOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds toggleTag, readAlsoUnder, getTagStates.
 */
export function useTagTreeStates(
  dependencies: Readonly<UseTagTreeStatesDependencies>,
): UseTagTreeStatesResult {
  // 🪝 Hooks
  const {
    coverLeaves,
    fillFromLeaves,
    leafIdsIn,
    measureTags,
    numberAt,
    readPicks,
    setLeavesById,
  } = dependencies;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Toggles a tag with everything beneath it, then the tags above follow. */
    const toggleTag = (
      items: readonly FilterOption[],
      selected: readonly unknown[],
      id: string,
    ): string[] => {
      const index = items.findIndex((item) => item.value === id);
      const shape = measureTags(items);

      if (index === -1) {
        return selected.filter((pick) => typeof pick === "string");
      }

      const covered = coverLeaves(items, selected, shape);
      const wasFull = fillFromLeaves(shape, covered)[index] ?? false;

      setLeavesById({ items, shape }, covered, {
        ids: leafIdsIn(items, shape, index),
        value: !wasFull,
      });

      return readPicks(items, shape, fillFromLeaves(shape, covered));
    };
    /** Reads the other parents of a tag listed under several. */
    const readAlsoUnder = (item: FilterOption): readonly string[] => {
      return TAG_ALSO_UNDER.safeParse(item.data).data?.alsoUnder ?? [];
    };
    /** Each tag's state for the picks. */
    const getTagStates = (
      items: readonly FilterOption[],
      selected: readonly unknown[],
    ): Map<string, TagCheckState> => {
      const shape = measureTags(items);
      const covered = coverLeaves(items, selected, shape);
      const full = fillFromLeaves(shape, covered);
      const states = new Map<string, TagCheckState>();

      // Running counts of the leaves covered, so what lies beneath a tag is read
      // as one difference.
      const counts = [0];
      let total = 0;

      for (const flag of covered) {
        total += Number(flag);
        counts.push(total);
      }

      for (const [index, item] of items.entries()) {
        const below =
          numberAt(counts, numberAt(shape.end, index)) -
          numberAt(counts, index);

        states.set(
          item.value,
          full[index] ? "checked" : below > 0 ? "partial" : "unchecked",
        );
      }

      return states;
    };

    return { getTagStates, readAlsoUnder, toggleTag };
  }, [
    measureTags,
    coverLeaves,
    fillFromLeaves,
    setLeavesById,
    leafIdsIn,
    readPicks,
    numberAt,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
