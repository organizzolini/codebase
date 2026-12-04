import { useMemo } from "react";

import type { GroupExtent } from "../../../components/gallery/grouped-gallery/grouped-gallery.types";
import type { GalleryGroup } from "../../../components/gallery/meander-gallery/meanders-api.types";
import type { UseGroupIndexResult } from "./use-group-index.types";

// 🧩 Hook

/**
 * Notes each group's count and start by its header id.
 */
export function useGroupIndex(): UseGroupIndexResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Notes each group's exact count, and how many meanders come before it, by the id its header carries.
     */
    const indexGroups = (
      groups: readonly GalleryGroup[],
    ): Map<string, GroupExtent> => {
      const extents = new Map<string, GroupExtent>();
      let start = 0;
      // A stack rather than recursion keeps the frames flat however deep the
      // grouping goes.
      const stack = groups.map((group) => ({ group, parent: "" })).toReversed();

      for (let next = stack.pop(); next !== undefined; next = stack.pop()) {
        const { group, parent } = next;
        const id = `${parent}/${group.field}=${group.value}`;

        extents.set(id, { count: group.count, start });

        if (group.groups.length === 0) {
          start += group.count;
        } else {
          stack.push(
            ...group.groups
              .map((child) => ({ group: child, parent: id }))
              .toReversed(),
          );
        }
      }

      return extents;
    };

    return { indexGroups };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
