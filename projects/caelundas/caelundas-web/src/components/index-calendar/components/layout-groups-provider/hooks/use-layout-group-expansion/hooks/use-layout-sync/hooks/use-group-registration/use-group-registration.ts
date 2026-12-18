import { useEffect, useMemo, useRef as useReference } from "react";

import { listLoadedGroups } from "../../../../../use-group-levels/use-group-levels.utilities";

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
