import { useMemo } from "react";

import { readDepth } from "../../../components/calendar-query/filter-tag-editor/event-filter-tag-tree.utilities";

import { useTagTreeLeaves } from "./hooks/use-tag-tree-leaves/use-tag-tree-leaves";
import { useTagTreeNames } from "./hooks/use-tag-tree-names/use-tag-tree-names";
import { useTagTreePicks } from "./hooks/use-tag-tree-picks/use-tag-tree-picks";
import { useTagTreeRows } from "./hooks/use-tag-tree-rows/use-tag-tree-rows";
import { useTagTreeStates } from "./hooks/use-tag-tree-states/use-tag-tree-states";

import type { UseTagTreeResult } from "./use-tag-tree.types";
import type { FilterOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Reads a tag tree's rows, picks and ancestors.
 */
export function useTagTree(): UseTagTreeResult {
  // 🪝 Hooks
  const { countSelectedBelow, readFolder, readName } = useTagTreeNames();

  const { numberAt, toTagTreeRows } = useTagTreeRows({
    countSelectedBelow,
    readFolder,
    readName,
  });

  const { coverLeaves, measureTags, setLeavesById } = useTagTreeLeaves({
    numberAt,
  });

  const { fillFromLeaves, leafIdsIn, readPicks } = useTagTreePicks({
    numberAt,
  });

  const { getTagStates, readAlsoUnder, toggleTag } = useTagTreeStates({
    coverLeaves,
    fillFromLeaves,
    leafIdsIn,
    measureTags,
    numberAt,
    readPicks,
    setLeavesById,
  });

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Finds every tag above any of the given tags. */
    const findAncestors = (
      items: readonly FilterOption[],
      ids: readonly unknown[],
    ): Set<string> => {
      const ancestors = new Set<string>();

      // Walking the depth-first list with the path so far, rather than looking
      // each tag's parent up, reads it once.
      const path: { depth: number; id: string }[] = [];

      for (const item of items) {
        const depth = readDepth(item);

        while (path.length > 0 && (path.at(-1)?.depth ?? 0) >= depth) {
          path.pop();
        }

        if (ids.includes(item.value)) {
          for (const above of path) {
            ancestors.add(above.id);
          }
        }

        path.push({ depth, id: item.value });
      }

      return ancestors;
    };

    /** A short "also Benefic" and a title of paths for multi-parent tags. */
    const describeAlsoUnder = (
      item: FilterOption,
    ): undefined | { text: string; title: string } => {
      const paths = readAlsoUnder(item);

      if (paths.length === 0) {
        return undefined;
      }

      return {
        text: `also ${paths.map((path) => path.split(" / ").at(-1) ?? path).join(", ")}`,
        title: `Also under ${paths.join(", ")}`,
      };
    };

    return {
      describeAlsoUnder,
      findAncestors,
      getTagStates,
      readAlsoUnder,
      readFolder,
      toggleTag,
      toTagTreeRows,
    };
  }, [readFolder, toTagTreeRows, toggleTag, readAlsoUnder, getTagStates]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
