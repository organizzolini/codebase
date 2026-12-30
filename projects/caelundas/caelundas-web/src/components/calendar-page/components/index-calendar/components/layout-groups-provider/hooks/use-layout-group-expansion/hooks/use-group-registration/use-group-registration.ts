import { useEffect, useMemo, useRef as useReference } from "react";

import type { RegisteredGroup } from "../../../use-group-facets/use-group-facets.types";
import type {
  UseGroupRegistrationProperties,
  UseGroupRegistrationResult,
} from "./use-group-registration.types";

// 🧩 Hook

/**
 * Tells the open groups' state which groups are loaded: the same read again adds to what is open; a different read starts over.
 */
export function useGroupRegistration(
  properties: Readonly<UseGroupRegistrationProperties>,
): UseGroupRegistrationResult {
  const { dispatch, groups, query } = properties;

  // 🪝 Hooks
  const seenKey = useReference<null | string>(null);

  // 🏗 Setup
  const queryKey = query === undefined ? null : JSON.stringify(query);
  const { ids, levels } = useMemo(() => listLoadedGroups(groups), [groups]);

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    // A metric layout may have opened groups on these very ids.
    const isSameData =
      seenKey.current === null ||
      queryKey === null ||
      seenKey.current === queryKey;

    seenKey.current = queryKey ?? seenKey.current;
    dispatch({
      groupIds: ids,
      groupLevels: levels,
      type: isSameData ? "register" : "reset",
    });
  }, [dispatch, ids, levels, queryKey, seenKey]);

  // 🎁 Result
  return {};
}

// 🔏 Private Functions

/** The id and level of every group a layout draws, at every level, in tree order. */
function listLoadedGroups(groups: readonly RegisteredGroup[]): {
  ids: string[];
  levels: number[];
} {
  const ids: string[] = [];
  const levels: number[] = [];
  const pending = [...groups].toReversed();

  // A loop rather than recursion keeps the call stack flat however deep the tree goes.
  for (let group = pending.pop(); group !== undefined; group = pending.pop()) {
    ids.push(group.id);
    levels.push(group.level);
    pending.push(...(group.children ?? []).toReversed());
  }

  return { ids, levels };
}
